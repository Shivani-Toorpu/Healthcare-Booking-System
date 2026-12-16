import { configureAtlasDns } from "../config/atlasDns";
import mongoose, { Schema, model } from "mongoose";
const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["admin", "patient", "doctor"],
      required: true,
    },
    isApproved: { type: Boolean, default: false },
    rejected: { type: Boolean, default: false },
    suspended: { type: Boolean, default: false },
    version: { type: Number, default: 0 },
    revision: Number,
  },
  { timestamps: true },
);
export const User = model("User", userSchema);
const schedule = new Schema(
  {
    days: { type: [Number], required: true },
    start: { type: String, required: true },
    end: { type: String, required: true },
    duration: { type: Number, required: true },
    breakStart: { type: String, default: "" },
    breakEnd: { type: String, default: "" },
  },
  { _id: false },
);
export const Doctor = model(
  "Doctor",
  new Schema(
    {
      user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
      },
      specialization: { type: String, required: true },
      experience: { type: Number, required: true },
      fees: { type: Number, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      availableSlots: [{ date: String, time: String, isBooked: Boolean }],
      schedule,
      blocks: [String],
      revision: Number,
    },
    { timestamps: true },
  ),
);
const appointment = new Schema(
  {
    patient: { type: Schema.Types.ObjectId, ref: "User", required: true },
    doctor: { type: Schema.Types.ObjectId, ref: "Doctor", required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    duration: { type: Number, min: 5, max: 180 },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);
export const active: ("pending" | "confirmed" | "completed" | "cancelled")[] = [
  "pending",
  "confirmed",
];
appointment.index(
  { doctor: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { status: { $in: active } } },
);
appointment.index({ patient: 1, date: 1 });
export const Appointment = model("Appointment", appointment);
export async function connect() {
  if (!process.env.MONGO_URI) throw new Error("Set MONGO_URI");
  await configureAtlasDns(process.env.MONGO_URI, process.env.MONGO_DNS_FALLBACK);
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
}
