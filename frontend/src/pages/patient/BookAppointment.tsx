import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import API from "../../api/axios";
import { Page, useAction, useData } from "../../components/shared";
import { today, type Doctor, type Availability } from "../../types";

export default function BookAppointment() {
  const { doctorId } = useParams();
  const [query] = useSearchParams();
  const move = query.get("move");
  const navigate = useNavigate();
  const [day, setDay] = useState(today),
    [time, select] = useState(""),
    [notes, write] = useState("");
  const path = "/doctors/" + doctorId;
  const doc = useData<Doctor>(path);
  const view = useData<Availability>(
    day
      ? path +
          "/slots?date=" +
          day +
          (move ? "&move=" + encodeURIComponent(move) : "")
      : "",
  );
  const action = useAction();
  const submit = () =>
    action.run(async () => {
      try {
        if (move)
          await API.patch("/appointments/" + move + "/reschedule", {
            date: day,
            time,
          });
        else
          await API.post("/appointments", { doctorId, date: day, time, notes });
        navigate("/patient/appointments");
      } catch (e) {
        select("");
        view.reload();
        throw e;
      }
    });
  const d = doc.data;
  return (
    <Page
      title={move ? "Reschedule appointment" : "Book appointment"}
      error={action.error || doc.error || view.error}
    >
      {d && (
        <div className="calendar-layout">
          <section className="card panel">
            <h2>{d.user.name}</h2>
            <strong>
              {d.specialization} · ₹{d.fees}
            </strong>
            <p>{d.experience} years of experience</p>
            <p>{d.address}</p>
            <p>{d.phone}</p>
            {move && (
              <p>
                Your original time stays reserved until the change succeeds. The
                doctor will need to confirm the new time.
              </p>
            )}
          </section>
          <section className="card panel">
            <h2>Choose a time</h2>
            <label>
              Appointment date · IST
              <input
                type="date"
                className="form-input"
                min={today()}
                value={day}
                onChange={(e) => {
                  setDay(e.target.value);
                  select("");
                }}
              />
            </label>
            {view.loading && <p role="status">Checking availability…</p>}
            {view.data &&
              (!view.data.slots.length ? (
                <p>
                  No available times. Times that overlap your appointments are
                  hidden. Try another date.
                </p>
              ) : (
                <div className="choices">
                  {view.data.slots.map((x) => (
                    <button
                      key={x.time}
                      aria-pressed={time === x.time}
                      onClick={() => select(x.time)}
                    >
                      {x.time}
                    </button>
                  ))}
                </div>
              ))}
            {!move && (
              <label>
                Note for your doctor (optional)
                <textarea
                  maxLength={1000}
                  className="form-input"
                  value={notes}
                  onChange={(e) => write(e.target.value)}
                />
              </label>
            )}
            <button
              className="btn btn-primary"
              disabled={!time || action.busy || !view.data}
              onClick={submit}
            >
              {move ? "Confirm new time" : "Request appointment"} {time}
            </button>
          </section>
        </div>
      )}
    </Page>
  );
}
