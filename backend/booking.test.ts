import { vi, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import mongoose from "mongoose";
import { resolve } from "node:path";
import { createApp } from "./app";
import { connect, User, Appointment } from "./models";
import { generate, availability, scheduleSchema, today } from "./scheduling";
const api = request(createApp("isolated-test-secret"));
let db: MongoMemoryReplSet;
beforeAll(async () => {
  db = await MongoMemoryReplSet.create({
    binary: { downloadDir: resolve("node_modules/.cache/mongodb-binaries") },
    replSet: { count: 1 },
  });
  process.env.MONGO_URI = db.getUri();
  await connect();
}, 300000);
afterAll(async () => {
  await mongoose.disconnect();
  await db?.stop();
});
const schedule = {
  days: [1, 2, 3, 4, 5],
  start: "09:00",
  end: "12:10",
  duration: 30,
  breakStart: "10:15",
  breakEnd: "10:45",
};
const date = "2099-01-05";
it("skips partial slots, overlapping breaks and weekends", () => {
  expect(generate(schedule, date)).toEqual([
    "09:00",
    "09:30",
    "11:00",
    "11:30",
  ]);
  expect(generate(schedule, "2099-01-04")).toEqual([]);
});
it("uses India time and rejects invalid rules", () => {
  expect(today(new Date("2026-01-01T19:00:00Z"))).toBe("2026-01-02");
  for (const changes of [
    { duration: 0 },
    { end: "08:00" },
    { days: [] },
    { days: [1, 1] },
    { breakEnd: "" },
  ])
    expect(scheduleSchema.safeParse({ ...schedule, ...changes }).success).toBe(
      false,
    );
});
it("supports existing manual schedules and excludes past days", () => {
  const doc = { availableSlots: [{ date, time: "09:00" }], blocks: [] };
  expect(availability(doc, date, []).slots).toHaveLength(1);
  expect(availability({ ...doc, schedule }, "2020-01-01", []).slots).toEqual(
    [],
  );
});
async function register(name: string, role = "patient") {
  const result = await api
    .post("/api/auth/register")
    .send({
      name,
      email: name + "@example.org",
      role,
      password: "test-only-password",
    })
    .expect(201);
  return {
    id: result.body._id,
    headers: { Authorization: "Bearer " + result.body.token },
  };
}
it("restricts signup and protected endpoints", async () => {
  await api
    .post("/api/auth/register")
    .send({
      role: "admin",
      name: "Admin",
      email: "test@example.org",
      password: "test-only-password",
    })
    .expect(400);
  await api.get("/api/admin/users").expect(401);
});
it("exercises role boundaries, booking races and atomic changes against MongoDB", async () => {
  const [admin, doc, p, q, other] = await Promise.all([
    register("admin"),
    register("doctor", "doctor"),
    register("p"),
    register("q"),
    register("other", "doctor"),
  ]);
  await User.updateOne({ _id: admin.id }, { role: "admin" });
  const profile = {
    specialization: "Dermatology",
    phone: "9999999999",
    address: "Clinic",
    experience: 2,
    fees: 500,
  };
  const doctorId = (
    await api
      .post("/api/doctors/profile")
      .set(doc.headers)
      .send(profile)
      .expect(200)
  ).body._id;
  await api
    .post("/api/doctors/profile")
    .set(other.headers)
    .send(profile)
    .expect(200);
  const rules = (s: object) =>
    api.put("/api/doctors/schedule").set(doc.headers).send(s);
  await rules(schedule).expect(204);
  const book = (time: string, u = p) =>
    api
      .post("/api/appointments")
      .set(u.headers)
      .send({ doctorId, date, time, notes: "private" });
  await api.get("/api/appointments/doctor").set(doc.headers).expect(403);
  await book("09:00").expect(403);
  await api.get("/api/admin/users").set(p.headers).expect(403);
  for (const d of [doc, other])
    await api
      .put("/api/admin/doctors/" + d.id + "/approve")
      .set(admin.headers)
      .send({ specialization: profile.specialization })
      .expect(200);
  await book("10:00").expect(409);
  const block = (blocked: boolean, time?: string) =>
    api
      .put("/api/doctors/block")
      .set(doc.headers)
      .send({ date, time, blocked });
  await block(true).expect(204);
  await book("09:00").expect(409);
  await block(false).expect(204);
  const race = await Promise.all(
    Array.from({ length: 10 }, (_, i) => book("09:00", i % 2 ? p : q)),
  );
  expect(race.map((r) => r.status).sort()).toEqual([
    201,
    ...Array(9).fill(409),
  ]);
  await rules({ ...schedule, duration: 15 }).expect(409);
  const a = race.find((r) => r.status === 201)!.body;
  const owner = a.patient === p.id ? p : q;
  const path = "/api/appointments/" + a._id;
  await block(true, "09:00").expect(409);
  await block(true).expect(409);
  await rules({ ...schedule, start: "09:30" }).expect(409);
  await api
    .put(path + "/status")
    .set(other.headers)
    .send({ status: "confirmed" })
    .expect(404);
  await api
    .put(path + "/status")
    .set(doc.headers)
    .send({ status: "confirmed" })
    .expect(200);
  await api
    .put(path + "/cancel")
    .set(owner === p ? q.headers : p.headers)
    .expect(404);
  const move = (time: string) =>
    api
      .patch(path + "/reschedule")
      .set(owner.headers)
      .send({ date, time });
  await block(true, "09:30").expect(204);
  await move("09:30").expect(409);
  expect((await Appointment.findById(a._id))?.time).toBe("09:00");
  await block(false, "09:30").expect(204);
  await move("09:30").expect(200);
  await book("09:00").expect(201);
  await api
    .put(path + "/cancel")
    .set(owner.headers)
    .expect(200);
  await book("09:30").expect(201);
  await api
    .put(path + "/cancel")
    .set(owner.headers)
    .expect(409);
  await book("09:30").expect(409);
  const mixed = await Promise.all([book("11:00"), block(true, "11:00")]);
  expect(mixed.map((x) => x.status).sort()).toEqual([expect.any(Number), 409]);
  expect(mixed.some((x) => x.status === 201 || x.status === 204)).toBe(true);
  const summary = await api
    .get("/api/admin/appointments")
    .set(admin.headers)
    .expect(200);
  expect(summary.text).not.toContain("private");
  await api
    .put("/api/admin/users/" + p.id + "/access")
    .set(admin.headers)
    .send({ suspended: true })
    .expect(200);
  await book("11:30").expect(401);
}, 60000);
it("invalidates a suspended session even after reactivation", async () => {
  const admin = await register("manager"),
    u = await register("access");
  await User.updateOne({ _id: admin.id }, { role: "admin" });
  for (const suspended of [true, false]) {
    await api
      .put("/api/admin/users/" + u.id + "/access")
      .set(admin.headers)
      .send({ suspended })
      .expect(200);
    await api.get("/api/me").set(u.headers).expect(401);
    await api
      .post("/api/auth/login")
      .send({ email: "access@example.org", password: "test-only-password" })
      .expect(suspended ? 403 : 200);
  }
});
it("protects completed visits and doctor ownership", async () => {
  const d = await register("complete", "doctor"),
    p = await register("history");
  await User.updateOne({ _id: d.id }, { isApproved: true });
  const profile = await api
    .post("/api/doctors/profile")
    .set(d.headers)
    .send({
      specialization: "GP",
      experience: 1,
      fees: 100,
      address: "Example",
      phone: "1234567890",
    })
    .expect(200);
  const a = await Appointment.create({
    doctor: profile.body._id,
    patient: p.id,
    status: "confirmed",
    date: "2020-01-01",
    time: "09:00",
  });
  const path = "/api/appointments/" + a.id + "/status";
  await api.put(path).set(p.headers).send({ status: "completed" }).expect(403);
  await api.put(path).set(d.headers).send({ status: "completed" }).expect(200);
  await api.put(path).set(d.headers).send({ status: "cancelled" }).expect(409);
});
it("enforces uniqueness even when writing directly to MongoDB", async () => {
  const visit = {
    doctor: new mongoose.Types.ObjectId(),
    patient: new mongoose.Types.ObjectId(),
    date,
    time: "09:00",
  };
  const a = await Appointment.create(visit);
  await expect(
    Appointment.create({ ...visit, status: "confirmed" }),
  ).rejects.toMatchObject({ code: 11000 });
  await a.updateOne({ status: "cancelled" });
  expect((await Appointment.create(visit)).status).toBe("pending");
});

it("keeps a manual block when reopening a full day", () => {
  const calendar = {
    schedule,
    availableSlots: [],
    blocks: [date + " 09:00", date],
  };
  expect(
    availability(calendar, date, []).slots.every((x) => x.status === "blocked"),
  ).toBe(true);
  calendar.blocks.pop();
  expect(
    availability(calendar, date, [{ time: "09:30", duration: 30 }]).slots.map(
      (s) => s.status,
    ),
  ).toEqual(["blocked", "booked", "available", "available"]);
});
it("rejects malformed authorization and prevents forged profile fields", async () => {
  const doc = await register("boundary", "doctor");
  await api
    .get("/api/me")
    .set("Authorization", "bad " + doc.headers.Authorization)
    .expect(401);
  const me = await api.get("/api/me").set(doc.headers).expect(200);
  expect(me.body).not.toHaveProperty("password");
  expect(me.body).not.toHaveProperty("version");
  await api
    .put("/api/doctors/profile")
    .set(doc.headers)
    .send({
      specialization: "General",
      phone: "1234567890",
      address: "Clinic",
      experience: 3,
      fees: 0,
      isApproved: true,
    })
    .expect(400);
});

it("returns actionable errors together and accepts zero years and fractional fees", async () => {
  const doc = await register("validation", "doctor");
  const save = () => api.put("/api/doctors/profile").set(doc.headers);
  const result = await save()
    .send({
      phone: "-------",
      experience: "-1.5",
      fees: "5.555",
      specialization: " ",
      address: " ",
    })
    .expect(400);
  expect(result.body.fields).toEqual({
    phone: expect.stringContaining("digits"),
    fees: expect.stringContaining("decimal"),
    experience: expect.stringContaining("whole years"),
    address: expect.stringContaining("clinic address"),
    specialization: expect.stringContaining("specialization"),
  });
  expect(result.body.message).toBe(result.body.fields.specialization);
  await save()
    .send({
      phone: "+91 9876543210",
      experience: "0",
      fees: "500.50",
      specialization: "Dermatology",
      address: "Clinic",
    })
    .expect(200);
});

const details = {
  specialization: "Cardiology",
  experience: 2,
  fees: 200,
  phone: "9876543210",
  address: "Clinic",
};
const hours = { ...schedule, breakStart: "", breakEnd: "" };
async function practice(name: string, duration: number) {
  const doctor = await register(name, "doctor");
  const profile = await api
    .put("/api/doctors/profile")
    .set(doctor.headers)
    .send(details)
    .expect(200);
  await User.updateOne({ _id: doctor.id }, { isApproved: true });
  const change = (minutes: number) =>
    api
      .put("/api/doctors/schedule")
      .set(doctor.headers)
      .send({ ...hours, duration: minutes });
  await change(duration).expect(204);
  return { ...doctor, doctorId: profile.body._id, change };
}
it("rejects overlapping bookings and moves across doctors, but allows adjacent visits", async () => {
  const p = await register("overlap");
  const long = await practice("long", 60),
    short = await practice("short", 30);
  const book = (doctorId: string, time: string) =>
    api.post("/api/appointments").set(p.headers).send({ doctorId, date, time });
  const first = await book(long.doctorId, "09:00").expect(201);
  expect(first.body.duration).toBe(60);
  await book(short.doctorId, "09:00").expect(409);
  await book(short.doctorId, "09:30").expect(409);
  const list = await api
    .get("/api/doctors/" + short.doctorId + "/slots")
    .query({ date })
    .set(p.headers)
    .expect(200);
  expect(list.body.slots[0].time).toBe("10:00");
  const second = await book(short.doctorId, "10:00").expect(201);
  const move = () =>
    api
      .patch("/api/appointments/" + second.body._id + "/reschedule")
      .set(p.headers)
      .send({ date, time: "09:30" });
  await move().expect(409);
  expect((await Appointment.findById(second.body._id))?.time).toBe("10:00");
  await api
    .put("/api/appointments/" + first.body._id + "/cancel")
    .set(p.headers)
    .expect(200);
  await move().expect(200);
  await book(long.doctorId, "09:00").expect(409);
}, 20000);
it("serializes simultaneous reservations by one patient with different doctors", async () => {
  const p = await register("concurrent");
  const a = await practice("alpha", 60),
    b = await practice("beta", 30);
  const book = (doctorId: string, time: string) =>
    api.post("/api/appointments").set(p.headers).send({ doctorId, date, time });
  const race = await Promise.all([
    book(a.doctorId, "09:00"),
    book(b.doctorId, "09:30"),
  ]);
  expect(race.map((r) => r.status).sort()).toEqual([201, 409]);
}, 20000);
it("protects an ongoing consultation up to its recorded end", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(new Date(date + "T09:10:00+05:30"));
    const d = await practice("ongoing", 60);
    await Appointment.create({
      doctor: d.doctorId,
      patient: new mongoose.Types.ObjectId(),
      date,
      time: "09:00",
      duration: 60,
      status: "confirmed",
    });
    await d.change(30).expect(409);
    vi.setSystemTime(new Date(date + "T10:00:00+05:30"));
    await d.change(30).expect(204);
  } finally {
    vi.useRealTimers();
  }
}, 20000);
it("keeps the original duration on legacy appointments when hours change", async () => {
  const d = await practice("legacy", 30);
  const a = await Appointment.create({
    doctor: d.doctorId,
    patient: new mongoose.Types.ObjectId(),
    date,
    time: "09:00",
  });
  await d.change(60).expect(204);
  expect((await Appointment.findById(a.id))?.duration).toBe(30);
});
it("requires a fresh review only for substantive specialization changes", async () => {
  const admin = await register("reviewer"),
    p = await register("searcher");
  await User.updateOne({ _id: admin.id }, { role: "admin" });
  const d = await practice("review", 30);
  const edit = (specialization: string) =>
    api
      .put("/api/doctors/profile")
      .set(d.headers)
      .send({ ...details, specialization, fees: 300 });
  const see = () => api.get("/api/doctors/" + d.doctorId).set(p.headers);
  await edit(" cardiology ").expect(200);
  await see().expect(200);
  await edit("Dermatology").expect(200);
  await see().expect(404);
  await api
    .post("/api/appointments")
    .set(p.headers)
    .send({ doctorId: d.doctorId, date, time: "09:00" })
    .expect(403);
  const approve = (specialization: string) =>
    api
      .put("/api/admin/doctors/" + d.id + "/approve")
      .set(admin.headers)
      .send({ specialization });
  await approve("Cardiology").expect(409);
  await approve("Dermatology").expect(200);
  await see().expect(200);
}, 20000);
it("limits failed logins and signup requests separately and returns retry guidance", async () => {
  const client = request(createApp("limit-test"));
  for (const [route, limit] of [
    ["login", 10],
    ["register", 30],
  ] as const) {
    const send = () => client.post("/api/auth/" + route).send({});
    for (let i = 0; i < limit; i++) await send().expect(400);
    const result = await send().expect(429);
    expect(Number(result.headers["retry-after"])).toBeGreaterThan(0);
    expect(result.body.message).toContain("15 minutes");
  }
});
