export interface Account {
  _id: string;
  name: string;
  email: string;
  role: "doctor" | "patient" | "admin";
  isApproved: boolean;
  rejected: boolean;
  suspended: boolean;
}
export type Session = Account & { token: string };
export interface Schedule {
  days: number[];
  start: string;
  end: string;
  duration: number;
  breakStart: string;
  breakEnd: string;
}
export interface Doctor {
  _id: string;
  user: Account;
  specialization: string;
  phone: string;
  address: string;
  experience: number;
  fees: number;
  schedule?: Schedule;
}
export interface Visit {
  _id: string;
  doctor: Doctor | null;
  patient: Account | null;
  date: string;
  time: string;
  notes?: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
}
export interface Availability {
  closed?: boolean;
  slots: { time: string; status: "available" | "booked" | "blocked" }[];
}
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(
    new Date(),
  );
