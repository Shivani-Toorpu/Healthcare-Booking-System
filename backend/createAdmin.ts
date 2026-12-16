import "dotenv/config";
import { User, connect } from "./models";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { z } from "zod";
async function provision() {
  const email = z.email().parse(process.env.ADMIN_EMAIL?.trim().toLowerCase());
  const password = z
    .string()
    .min(12)
    .refine((p) => Buffer.byteLength(p) <= 72)
    .parse(process.env.ADMIN_PASSWORD);
  await connect();
  await User.create({
    name: "Admin",
    role: "admin",
    email,
    password: await bcrypt.hash(password, 12),
  });
  console.log("Administrator created");
}
provision()
  .catch(() => {
    console.error(
      "Check database, unique ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters, max 72 bytes)",
    );
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
