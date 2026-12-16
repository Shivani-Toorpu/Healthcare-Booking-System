import type { RequestHandler, Response } from "express";
import { z } from "zod";
import type { User } from "../models";
export const id = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid ID");
export function check(
  value: unknown,
  status: number,
  message: string,
): asserts value {
  if (!value) throw Object.assign(new Error(message), { status });
}
export function actor(res: Response): InstanceType<typeof User> {
  return res.locals.user;
}
export const only =
  (role: string): RequestHandler =>
  (_, res, next) => {
    check(actor(res).role === role, 403, "Access denied");
    next();
  };
