import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import { Page, useAction, useData } from "../../components/shared";
import {
  today,
  type Doctor,
  type Schedule,
  type Availability,
} from "../../types";

const defaults: Schedule = {
  days: [1, 2, 3, 4, 5],
  start: "09:00",
  end: "17:00",
  duration: 30,
  breakStart: "13:00",
  breakEnd: "14:00",
};
export default function ManageSlots() {
  const profile = useData<Doctor>("/doctors/my-profile");
  const [draft, set] = useState<Schedule>();
  const s = draft || profile.data?.schedule || defaults;
  const [day, choose] = useState(today);
  const url =
    profile.data && day
      ? "/doctors/" + profile.data._id + "/slots?date=" + day
      : "";
  const view = useData<Availability>(url);
  const action = useAction();
  const closed = view.data?.closed;
  const block = (blocked: boolean, time?: string) =>
    action.run(
      async () => {
        try {
          await API.put("/doctors/block", { date: day, time, blocked });
        } finally {
          view.reload();
        }
      },
      blocked ? "Availability blocked" : "Availability restored",
    );
  return (
    <Page
      title="Manage availability"
      error={action.error || profile.error || view.error}
      success={action.success}
    >
      {!profile.data ? (
        profile.error ? (
          <Link to="/doctor/profile">Set up profile</Link>
        ) : (
          "Loading…"
        )
      ) : (
        <div className="calendar-layout">
          <form
            className="card panel"
            onSubmit={(e) => {
              e.preventDefault();
              action.run(async () => {
                await API.put("/doctors/schedule", s);
                view.reload();
              }, "Weekly schedule saved");
            }}
          >
            <h2>Weekly schedule</h2>
            <p>
              All times are in India Standard Time. Saving replaces manually
              listed slots with weekly hours.
            </p>
            <div className="choices">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (day, i) => (
                  <button
                    type="button"
                    key={day}
                    aria-pressed={s.days.includes(i)}
                    onClick={() =>
                      set({
                        ...s,
                        days: s.days.includes(i)
                          ? s.days.filter((d) => d !== i)
                          : [...s.days, i],
                      })
                    }
                  >
                    {day}
                  </button>
                ),
              )}
            </div>
            <div className="time-grid">
              {(["start", "end", "breakStart", "breakEnd"] as const).map(
                (field, i) => (
                  <label key={field}>
                    {["Starts", "Ends", "Break starts", "Break ends"][i]}
                    <input
                      className="form-input"
                      type="time"
                      required={i < 2}
                      value={s[field]}
                      onChange={(e) => set({ ...s, [field]: e.target.value })}
                    />
                  </label>
                ),
              )}
            </div>
            <p>Clear both break times for an uninterrupted day.</p>
            <label>
              Consultation length (minutes)
              <input
                className="form-input"
                type="number"
                min={5}
                max={180}
                required
                value={s.duration || ""}
                onChange={(e) =>
                  set({ ...s, duration: Number(e.target.value) })
                }
              />
            </label>
            <button
              className="btn btn-primary"
              disabled={action.busy || !s.days.length}
            >
              Save weekly schedule
            </button>
          </form>
          <section className="card panel">
            <h2>Daily exceptions</h2>
            <p>
              Select a time to block or reopen it. Booked times are protected.
            </p>
            <label>
              Date
              <input
                type="date"
                min={today()}
                value={day}
                onChange={(e) => choose(e.target.value)}
                className="form-input"
              />
            </label>
            {view.loading && <p role="status">Checking availability…</p>}
            {view.data && (
              <>
                <button
                  className="btn btn-outline"
                  disabled={
                    action.busy ||
                    view.data.slots.some((s) => s.status === "booked")
                  }
                  onClick={() => block(!closed)}
                >
                  {closed ? "Reopen day" : "Block whole day"}
                </button>
                {closed ? (
                  <p>Day off. Individual blocks remain when reopened.</p>
                ) : view.data.slots.length ? (
                  <div className="choices">
                    {view.data.slots.map(({ time, status }) => (
                      <button
                        key={time}
                        disabled={action.busy || status === "booked"}
                        aria-pressed={status === "blocked"}
                        onClick={() => block(status === "available", time)}
                      >
                        {time} · {status}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p>No remaining hours. Check your saved schedule.</p>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </Page>
  );
}
