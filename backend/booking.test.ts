import { it, expect, beforeAll, afterAll } from "vitest";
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
    availability(calendar, date, ["09:30"]).slots.map((s) => s.status),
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
