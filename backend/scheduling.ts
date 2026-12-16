import { format, getDay } from "date-fns";
import { TZDate } from "@date-fns/tz";
import { z } from "zod";

export const date = z.iso.date();
export const time = z.iso.time({ precision: -1 });
export const today = (now = new Date()) =>
  format(new TZDate(now, "Asia/Kolkata"), "yyyy-MM-dd");
export const instant = (day: string, clock: string) =>
  Date.parse(day + "T" + clock + ":00+05:30");
export const future = (day: string, clock: string) =>
  instant(day, clock) > Date.now();
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const clock = (n: number) =>
  String(Math.floor(n / 60)).padStart(2, "0") +
  ":" +
  String(n % 60).padStart(2, "0");
export const scheduleSchema = z
  .object({
    days: z
      .array(z.int().min(0).max(6))
      .min(1, "Select a working day")
      .max(7)
      .refine(
        (days) => new Set(days).size === days.length,
        "Choose each day only once",
      ),
    start: time,
    end: time,
    duration: z.int().min(5).max(180),
    breakStart: time.or(z.literal("")),
    breakEnd: time.or(z.literal("")),
  })
  .strict()
  .refine((s) => s.start < s.end, "Choose an end time after the start time.")
  .refine(
    (s) =>
      (!s.breakStart && !s.breakEnd) ||
      (s.start <= s.breakStart &&
        s.breakStart < s.breakEnd &&
        s.breakEnd <= s.end),
    "Set both break times within working hours, with the break ending after it starts.",
  )
  .refine(
    (s) => grid(s).length > 0,
    "Allow time for at least one consultation",
  );
export type Schedule = z.infer<typeof scheduleSchema>;
function grid(s: {
  start: string;
  end: string;
  duration: number;
  breakStart: string;
  breakEnd: string;
}) {
  const slots: string[] = [];
  if (!Number.isInteger(s.duration) || s.duration < 5) return slots;
  for (
    let i = minutes(s.start);
    i + s.duration <= minutes(s.end);
    i += s.duration
  ) {
    if (
      s.breakStart &&
      i < minutes(s.breakEnd) &&
      i + s.duration > minutes(s.breakStart)
    )
      continue;
    slots.push(clock(i));
  }
  return slots;
}
export function generate(s: Schedule, day: string) {
  const weekday = getDay(new TZDate(instant(day, "12:00"), "Asia/Kolkata"));
  return s.days.includes(weekday) ? grid(s) : [];
}
export type Calendar = {
  schedule?: Schedule | null;
  availableSlots: { date?: string | null; time?: string | null }[];
  blocks: string[];
};
export type VisitWindow = { time: string; duration: number };
export const visitLength = (doc: Pick<Calendar, "schedule">) =>
  doc.schedule?.duration ?? 30;
export function overlaps(a: VisitWindow, b: VisitWindow) {
  const left = minutes(a.time),
    right = minutes(b.time);
  return left < right + b.duration && right < left + a.duration;
}
export function availability(
  doc: Calendar,
  day: string,
  booked: VisitWindow[],
) {
  const times = doc.schedule
    ? generate(doc.schedule, day)
    : Array.from(
        new Set(
          doc.availableSlots
            .filter((x) => x.date === day && x.time)
            .map((x) => x.time!),
        ),
      ).sort();
  const duration = visitLength(doc),
    blocks = new Set(doc.blocks);
  const closed = blocks.has(day);
  return {
    closed,
    slots: times
      .filter((t) => future(day, t))
      .map((time) => ({
        time,
        status: booked.some((visit) => overlaps({ time, duration }, visit))
          ? "booked"
          : closed || blocks.has(day + " " + time)
            ? "blocked"
            : "available",
      })),
  };
}
