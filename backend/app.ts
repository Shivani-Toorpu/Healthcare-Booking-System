import { rateLimit } from "express-rate-limit";
import express, {
  type ErrorRequestHandler,
  type RequestHandler,
} from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { z } from "zod";
import { User, Doctor, Appointment } from "./models";
import { bookingRoutes } from "./routes/booking";
import { check, id, actor, only } from "./middleware/access";

mongoose.set("transactionAsyncLocalStorage", true);
const email = z.string().trim().toLowerCase().pipe(z.email());
const login = z.object({ email, password: z.string().min(1).max(256) });
const registration = login
  .extend({
    name: z.string().trim().min(1).max(100),
    role: z.enum(["doctor", "patient"]).default("patient"),
    password: z
      .string()
      .min(8)
      .refine(
        (p) => Buffer.byteLength(p) <= 72,
        "Shorten your password. Some characters, such as emoji, count more than once.",
      ),
  })
  .strict();
const profile = z
  .object({
    specialization: z.string().trim().min(1).max(100),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 ()-]{7,20}$/)
      .refine(
        (value) => value.replace(/\D/g, "").length >= 7 && value.length <= 20,
      ),
    address: z.string().trim().min(1).max(300),
    fees: z
      .union([
        z.number().multipleOf(0.01),
        z.string().regex(/^\d+(\.\d{1,2})?$/),
      ])
      .pipe(z.coerce.number<string | number>().min(0).max(1000000)),
    experience: z
      .union([z.number(), z.string().regex(/^\d+$/)])
      .pipe(z.coerce.number<string | number>().int().min(0).max(100)),
  })
  .strict();
const fieldMessages: Record<string, string> = {
  specialization: "Enter a specialization of up to 100 characters.",
  address: "Enter a clinic address of up to 300 characters.",
  phone:
    "Enter at least 7 digits, using up to 20 characters. You can include a country code such as +91.",
  experience: "Enter whole years of experience from 0 to 100.",
  fees: "Enter a fee between ₹0 and ₹10,00,000 with up to two decimal places.",
  email: "Enter a valid email address.",
  name: "Enter your name using up to 100 characters.",
  role: "Choose Patient or Doctor.",
  duration: "Enter a whole number of minutes from 5 to 180.",
  start: "Choose a start time.",
  end: "Choose an end time.",
  breakStart: "Choose a valid break start time.",
  breakEnd: "Choose a valid break end time.",
  time: "Select a valid appointment time.",
  date: "Select a valid appointment date.",
  notes: "Keep your note within 1,000 characters.",
};
const publicFields = "user specialization fees experience phone address";
export function createApp(secret: string) {
  if (!secret) throw new Error("Set JWT_SECRET");
  const app = express();
  app.use(
    cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }),
    express.json({ limit: "32kb" }),
  );
  app.get("/api/health", (_, res) => res.send("Booking API ready"));
  const signIn = (u: InstanceType<typeof User>) => ({
    _id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isApproved: u.isApproved,
    token: jwt.sign({ id: u.id, version: u.version }, secret, {
      expiresIn: "8h",
    }),
  });
  const authLimit = (limit: number, skipSuccessfulRequests = false) =>
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit,
      skipSuccessfulRequests,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: {
        message: "Too many attempts. Please try again in 15 minutes.",
      },
    });
  app.post("/api/auth/register", authLimit(30), async (req, res) => {
    const input = registration.parse(req.body);
    const user = await User.create({
      ...input,
      password: await bcrypt.hash(input.password, 10),
    });
    res.status(201).json(signIn(user));
  });
  app.post("/api/auth/login", authLimit(10, true), async (req, res) => {
    const input = login.parse(req.body);
    const user = await User.findOne({ email: input.email }).select("+password");
    check(
      user && (await bcrypt.compare(input.password, user.password)),
      401,
      "Invalid email or password",
    );
    check(!user.suspended, 403, "Account suspended");
    res.json(signIn(user));
  });
  app.use("/api", async (req, res, next) => {
    const token = /^Bearer (\S+)$/i.exec(
      req.header("authorization") || "",
    )?.[1];
    const data = token
      ? jwt.verify(token, secret, { algorithms: ["HS256"] })
      : null;
    check(
      data && typeof data !== "string" && id.safeParse(data.id).success,
      401,
      "Sign in again",
    );
    const user = await User.findById(data.id);
    check(
      user && !user.suspended && user.version === data.version,
      401,
      "Sign in again",
    );
    res.locals.user = user;
    next();
  });
  app.get("/api/me", (_, res) => {
    const { _id, name, email, role, isApproved, rejected, suspended } =
      actor(res);
    res.json({ _id, name, email, role, isApproved, rejected, suspended });
  });
  const save: RequestHandler = async (req, res) => {
    const input = profile.parse(req.body);
    const user = actor(res)._id;
    const saved = await mongoose.connection.transaction(async () => {
      const previous = await Doctor.findOne({ user }).select("specialization");
      const changed =
        !!previous &&
        previous.specialization.toLowerCase() !==
          input.specialization.toLowerCase();
      const doc = await Doctor.findOneAndUpdate(
        { user },
        { $set: input },
        { upsert: true, returnDocument: "after" },
      );
      // Write even when already pending so a concurrent approval must retry.
      if (changed)
        await User.updateOne(
          { _id: user },
          {
            $set: { isApproved: false, rejected: false },
            $inc: { revision: 1 },
          },
        );
      return { ...doc.toObject(), reviewRequired: changed };
    });
    res.json(saved);
  };
  app
    .route("/api/doctors/profile")
    .post(only("doctor"), save)
    .put(only("doctor"), save);
  app.get("/api/doctors/my-profile", only("doctor"), async (_, res) => {
    const doc = await Doctor.findOne({ user: actor(res)._id });
    check(doc, 404, "Create your doctor profile first");
    res.json(doc);
  });
  app.get("/api/doctors", only("patient"), async (_, res) => {
    const doctors = await Doctor.find()
      .select(publicFields)
      .populate({
        path: "user",
        match: { role: "doctor", isApproved: true, suspended: { $ne: true } },
        select: "name",
      });
    res.json(doctors.filter((d) => d.user));
  });
  app.use("/api", bookingRoutes);
  app.get("/api/doctors/:id", only("patient"), async (req, res) => {
    const doc = await Doctor.findById(id.parse(req.params.id))
      .select(publicFields)
      .populate({
        path: "user",
        match: { role: "doctor", isApproved: true, suspended: { $ne: true } },
        select: "name",
      });
    check(doc?.user, 404, "Doctor unavailable");
    res.json(doc);
  });
  app.use("/api/admin", only("admin"));
  app.get("/api/admin/users", async (_, res) =>
    res.json(
      await User.find({ role: { $ne: "admin" } }).select(
        "name email role suspended isApproved rejected",
      ),
    ),
  );
  app.get("/api/admin/doctors", async (_, res) => {
    const doctors = await Doctor.find()
      .select(publicFields)
      .populate("user", "name email isApproved rejected suspended");
    res.json(doctors.filter((d) => d.user));
  });
  app.put("/api/admin/doctors/:id/:action", async (req, res) => {
    const approved =
      z.enum(["approve", "reject"]).parse(req.params.action) === "approve";
    const key = id.parse(req.params.id);
    const reviewed = z.object({ specialization: z.string() }).parse(req.body);
    const user = await mongoose.connection.transaction(async () => {
      const doc = await Doctor.findOne({ user: key }).select("specialization");
      check(doc, 404, "Profile missing");
      check(
        doc.specialization === reviewed.specialization,
        409,
        "Specialization changed. Refresh and review the updated profile.",
      );
      const account = await User.findOneAndUpdate(
        { _id: key, role: "doctor" },
        { isApproved: approved, rejected: !approved },
        { returnDocument: "after" },
      );
      check(account, 404, "Doctor missing");
      return account;
    });
    res.json(user);
  });
  app.put("/api/admin/users/:id/access", async (req, res) => {
    const { suspended } = z.object({ suspended: z.boolean() }).parse(req.body);
    const user = await User.findOneAndUpdate(
      { _id: id.parse(req.params.id), role: { $ne: "admin" } },
      { $set: { suspended }, $inc: { version: 1 } },
      { returnDocument: "after" },
    );
    check(user, 404, "User missing");
    res.json(user);
  });
  app.get("/api/admin/stats", async (_, res) => {
    const [patients, doctors, appointments, suspended] = await Promise.all([
      User.countDocuments({ role: "patient" }),
      User.countDocuments({ role: "doctor" }),
      Appointment.countDocuments(),
      User.countDocuments({ suspended: true }),
    ]);
    res.json({ patients, doctors, appointments, suspended });
  });
  app.get("/api/admin/appointments", async (_, res) =>
    res.json(
      await Appointment.find()
        .select("date time status doctor patient")
        .populate("patient", "name")
        .populate({
          path: "doctor",
          select: "user specialization",
          populate: { path: "user", select: "name" },
        })
        .sort({ date: -1, time: -1 }),
    ),
  );
  const errors: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof z.ZodError) {
      const fields: Record<string, string> = {};
      for (const issue of err.issues) {
        const key = String(issue.path[0] ?? "");
        if (!key || Object.hasOwn(fields, key)) continue;
        if (Object.hasOwn(fieldMessages, key)) fields[key] = fieldMessages[key];
        else if (issue.code === "custom") fields[key] = issue.message;
        else if (key === "password")
          fields[key] = _req.path.endsWith("/register")
            ? "Use at least 8 characters for your password."
            : "Enter your password.";
        else if (key === "days")
          fields.days = "Select at least one working day.";
      }
      const first = err.issues[0];
      const message =
        Object.values(fields)[0] ??
        (first.code === "custom"
          ? first.message
          : "Check your details and try again.");
      res.status(400).json({ message, fields });
      return;
    }
    if (err instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ message: "Sign in again" });
      return;
    }
    if (err.code === 11000) {
      res.status(409).json({
        message: err.keyPattern?.email
          ? "Email already registered"
          : "Slot already taken",
      });
      return;
    }
    const status = err.status || 500;
    if (status >= 500) console.error(err.name, err.code);
    res.status(status).json({
      message:
        status >= 500
          ? "Unable to process request"
          : err.type
            ? "Invalid request body"
            : err.message,
    });
  };
  app.use(errors);
  return app;
}
