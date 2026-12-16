import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { actor, only, check, id } from "../middleware/access";
import { Doctor, Appointment, User, active } from "../models";
import {
  availability,
  date,
  time,
  today,
  future,
  scheduleSchema,
  generate,
  instant,
  overlaps,
  visitLength,
  type VisitWindow,
} from "../scheduling";

const router = Router();
export { router as bookingRoutes };
const patient = only("patient"),
  doctor = only("doctor");
const target = z.object({ date, time });
const booking = target
  .extend({
    doctorId: id,
    notes: z.string().trim().max(1000).default(""),
  })
  .strict();
type Doc = InstanceType<typeof Doctor>;
type Account = InstanceType<typeof User>;

// Touch the same doctor document in each transaction. Concurrent calendar
// edits and reservations conflict and MongoDB retries with a fresh snapshot.
async function lock(filter: { user: Account["_id"] } | { _id: string }) {
  const d = await Doctor.findOneAndUpdate(
    filter,
    { $inc: { revision: 1 } },
    { returnDocument: "after" },
  );
  check(d, 404, "Create a doctor profile first");
  return d;
}
async function view(d: Doc, day: string) {
  const taken = await Appointment.find({
    doctor: d._id,
    date: day,
    status: { $in: active },
  })
    .select("time duration")
    .lean();
  return availability(
    d,
    day,
    taken.map((a) => ({
      time: a.time,
      duration: a.duration ?? visitLength(d),
    })),
  );
}

// The patient's revision write in reserve serializes bookings across doctors.
// Older appointments lack a duration. Resolve those against the original schedule.
async function patientVisits(
  patient: Account["_id"],
  date: string,
  moving?: mongoose.Types.ObjectId,
): Promise<VisitWindow[]> {
  const visits = await Appointment.find({
    patient,
    date,
    status: { $in: active },
    ...(moving ? { _id: { $ne: moving } } : {}),
  })
    .select("time duration doctor")
    .lean();
  const missing = visits.filter((v) => v.duration == null);
  const doctors = missing.length
    ? await Doctor.find({ _id: { $in: missing.map((v) => v.doctor) } })
        .select("schedule")
        .lean()
    : [];
  const lengths = new Map(doctors.map((d) => [String(d._id), visitLength(d)]));
  return visits.map((v) => ({
    time: v.time,
    duration: v.duration ?? lengths.get(String(v.doctor)) ?? 30,
  }));
}
const enabled = {
  role: "doctor" as const,
  isApproved: true,
  suspended: { $ne: true },
};
router.get("/doctors/:id/slots", async (req, res) => {
  const d = await Doctor.findById(id.parse(req.params.id));
  const u = actor(res);
  check(d, 404, "Doctor unavailable");
  const own = u.role === "doctor" && u._id.equals(d.user);
  check(
    own ||
      (u.role === "patient" &&
        (await User.exists({ _id: d.user, ...enabled }))),
    403,
    "Doctor unavailable",
  );
  const day = date.parse(req.query.date);
  const result = await view(d, day);
  if (own) return res.json(result);
  const moving = req.query.move
    ? await Appointment.findOne({
        _id: id.parse(req.query.move),
        patient: u._id,
        doctor: d._id,
        status: { $in: active },
      }).select("_id")
    : null;
  const busy = await patientVisits(u._id, day, moving?._id);
  const duration = visitLength(d);
  res.json({
    slots: result.slots.filter(
      (s) =>
        s.status === "available" &&
        !busy.some((v) => overlaps({ time: s.time, duration }, v)),
    ),
  });
});
router.put("/doctors/schedule", doctor, async (req, res) => {
  const schedule = scheduleSchema.parse(req.body);
  await mongoose.connection.transaction(async () => {
    const d = await lock({ user: actor(res)._id });
    const upcoming = await Appointment.find({
      doctor: d._id,
      status: { $in: active },
      date: { $gte: today() },
    })
      .select("date time duration")
      .lean();
    // A shorter grid could put another patient inside an existing consultation.
    const shortening = d.schedule && schedule.duration < d.schedule.duration;
    for (const a of upcoming) {
      const duration = a.duration ?? visitLength(d);
      const start = instant(a.date, a.time);
      const now = Date.now();
      if (start + duration * 60000 <= now) continue;
      check(
        start > now,
        409,
        "Wait until the current appointment ends before changing your schedule.",
      );
      if (a.duration == null)
        await Appointment.updateOne({ _id: a._id }, { $set: { duration } });

      check(
        !shortening && generate(schedule, a.date).includes(a.time),
        409,
        "Schedule conflicts with " + a.date + " at " + a.time,
      );
    }
    for (const key of d.blocks) {
      const [day, t] = key.split(" ");
      if (t && future(day, t))
        check(
          !shortening && generate(schedule, day).includes(t),
          409,
          "Unblock " + key + " before changing the schedule",
        );
    }
    d.set("schedule", schedule);
    await d.save();
  });
  res.sendStatus(204);
});
router.put("/doctors/block", doctor, async (req, res) => {
  const input = z
    .strictObject({ date, time: time.optional(), blocked: z.boolean() })
    .parse(req.body);
  const key = input.date + (input.time ? " " + input.time : "");
  await mongoose.connection.transaction(async () => {
    const d = await lock({ user: actor(res)._id });
    check(input.date >= today(), 400, "Choose today or later");
    if (input.blocked) {
      const result = await view(d, input.date);
      if (input.time)
        check(
          result.slots.some(
            (x) => x.time === input.time && x.status === "available",
          ),
          409,
          "Slot unavailable",
        );
      else
        check(
          !result.slots.some((x) => x.status === "booked"),
          409,
          "Cancel existing appointments first",
        );
      if (!d.blocks.includes(key)) d.blocks.push(key);
    } else d.blocks = d.blocks.filter((x) => x !== key);
    await d.save();
  });
  res.sendStatus(204);
});
async function reserve(
  u: Account,
  doctorId: string,
  target: { date: string; time: string },
  moving?: mongoose.Types.ObjectId,
) {
  const d = await lock({ _id: doctorId });
  check(
    await User.findOneAndUpdate(
      { _id: d.user, ...enabled },
      { $inc: { revision: 1 } },
    ),
    403,
    "Doctor unavailable",
  );
  check(
    await User.findOneAndUpdate(
      { _id: u._id, suspended: { $ne: true } },
      { $inc: { revision: 1 } },
    ),
    403,
    "Account suspended",
  );
  const duration = visitLength(d);
  const busy = await patientVisits(u._id, target.date, moving);
  check(
    !busy.some((v) => overlaps({ time: target.time, duration }, v)),
    409,
    "You already have an appointment during this time. Choose another time.",
  );
  const result = await view(d, target.date);
  check(
    result.slots.some(
      (x) => x.status === "available" && x.time === target.time,
    ),
    409,
    "Slot unavailable. Choose another time.",
  );
  return duration;
}
router.post("/appointments", patient, async (req, res) => {
  const b = booking.parse(req.body),
    u = actor(res);
  const saved = await mongoose.connection.transaction(async () => {
    const duration = await reserve(u, b.doctorId, b);
    return Appointment.create({
      patient: u._id,
      doctor: b.doctorId,
      date: b.date,
      time: b.time,
      notes: b.notes,
      duration,
    });
  });
  res.status(201).json(saved);
});
router.get("/appointments/my", patient, async (_, res) => {
  res.json(
    await Appointment.find({ patient: actor(res)._id })
      .populate({
        path: "doctor",
        select: "user specialization address fees",
        populate: { path: "user", select: "name" },
      })
      .sort({ date: 1, time: 1 }),
  );
});
router.get("/appointments/doctor", doctor, async (_, res) => {
  check(actor(res).isApproved, 403, "Approval required to view appointments");
  const d = await Doctor.findOne({ user: actor(res)._id });
  check(d, 404, "Create a doctor profile first");
  res.json(
    await Appointment.find({ doctor: d._id })
      .populate("patient", "name email")
      .sort({ date: 1, time: 1 }),
  );
});
router.patch("/appointments/:id/reschedule", patient, async (req, res) => {
  const u = actor(res),
    slot = target.strict().parse(req.body);
  const saved = await mongoose.connection.transaction(async () => {
    const a = await Appointment.findOne({
      _id: id.parse(req.params.id),
      patient: u._id,
    });
    check(a, 404, "Appointment missing");
    check(
      active.includes(a.status) && future(a.date, a.time),
      409,
      "Only upcoming appointments can move",
    );
    const duration = await reserve(u, String(a.doctor), slot, a._id);
    a.set({ ...slot, duration, status: "pending" });
    return a.save();
  });
  res.json(saved);
});
router.put("/appointments/:id/cancel", patient, async (req, res) => {
  const a = await Appointment.findOne({
    _id: id.parse(req.params.id),
    patient: actor(res)._id,
  });
  check(a, 404, "Appointment missing");
  check(future(a.date, a.time), 409, "Appointment already started");
  const result = await Appointment.findOneAndUpdate(
    { _id: a._id, date: a.date, time: a.time, status: { $in: active } },
    { status: "cancelled" },
    { returnDocument: "after" },
  );
  check(result, 409, "Appointment changed");
  res.json(result);
});
router.put("/appointments/:id/status", doctor, async (req, res) => {
  const u = actor(res);
  check(u.isApproved, 403, "Approval required");
  const { status } = z
    .object({ status: z.enum(["completed", "confirmed", "cancelled"]) })
    .parse(req.body);
  const d = await Doctor.findOne({ user: u._id });
  check(d, 404, "Profile missing");
  const a = await Appointment.findOne({
    _id: id.parse(req.params.id),
    doctor: d._id,
  });
  check(a, 404, "Appointment missing");
  const upcoming = future(a.date, a.time);
  const valid =
    status === "completed"
      ? a.status === "confirmed" && !upcoming
      : status === "confirmed"
        ? a.status === "pending" && upcoming
        : active.includes(a.status);
  check(valid, 409, "Invalid appointment transition");
  const result = await Appointment.findOneAndUpdate(
    { _id: a._id, status: a.status, date: a.date, time: a.time },
    { status },
    { returnDocument: "after" },
  );
  check(result, 409, "Appointment changed");
  res.json(result);
});
