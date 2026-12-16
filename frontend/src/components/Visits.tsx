import { useState } from "react";
import { Link } from "react-router-dom";
import type { Visit } from "../types";
import API from "../api/axios";
import { Page, useData, useAction } from "./shared";
export default function Visits({
  role,
}: {
  role: "admin" | "doctor" | "patient";
}) {
  const admin = role === "admin",
    patient = role === "patient";
  const list = useData<Visit[]>(
    admin
      ? "/admin/appointments"
      : patient
        ? "/appointments/my"
        : "/appointments/doctor",
  );
  const [filter, set] = useState("All");
  const action = useAction();
  const change = (id: string, status: string) =>
    action.run(async () => {
      try {
        await API.put(
          "/appointments/" + id + (patient ? "/cancel" : "/status"),
          { status },
        );
      } finally {
        list.reload();
      }
    }, "Appointment updated");
  const rows = list.data?.filter(
    (v) => filter === "All" || v.status === filter,
  );
  return (
    <Page
      title={admin ? "Appointment summaries" : "My appointments"}
      error={action.error || list.error}
      success={action.success}
    >
      <div className="choices">
        {["All", "pending", "confirmed", "completed", "cancelled"].map((s) => (
          <button key={s} aria-pressed={filter === s} onClick={() => set(s)}>
            {s}
          </button>
        ))}
      </div>
      {list.loading && <p role="status">Loading appointments…</p>}
      {rows?.length === 0 && <p>No appointments here yet.</p>}
      {rows?.map((v) => {
        const future =
          Date.parse(v.date + "T" + v.time + ":00+05:30") > Date.now();
        const active = ["pending", "confirmed"].includes(v.status);
        return (
          <article className="card item" key={v._id}>
            <div>
              <strong>
                {patient
                  ? v.doctor?.user?.name || "Former doctor"
                  : v.patient?.name || "Former patient"}
                {admin && " · " + (v.doctor?.user?.name || "Former doctor")}
              </strong>
              <p>
                {v.date} · {v.time} IST{" "}
                <span className={"visit-status " + v.status}>{v.status}</span>
              </p>
              {!admin && v.notes && <p>{v.notes}</p>}
            </div>
            <div className="actions">
              {patient && active && future && v.doctor && (
                <Link
                  className="btn btn-outline btn-sm"
                  to={"/patient/book/" + v.doctor._id + "?move=" + v._id}
                >
                  Reschedule
                </Link>
              )}
              {role === "doctor" && future && v.status === "pending" && (
                <button
                  disabled={action.busy}
                  className="btn btn-primary btn-sm"
                  onClick={() => change(v._id, "confirmed")}
                >
                  Confirm
                </button>
              )}
              {role === "doctor" && !future && v.status === "confirmed" && (
                <button
                  disabled={action.busy}
                  className="btn btn-success btn-sm"
                  onClick={() => change(v._id, "completed")}
                >
                  Complete
                </button>
              )}
              {!admin && active && (!patient || future) && (
                <button
                  disabled={action.busy}
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    if (window.confirm("Cancel this appointment?"))
                      change(v._id, "cancelled");
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </article>
        );
      })}
    </Page>
  );
}
