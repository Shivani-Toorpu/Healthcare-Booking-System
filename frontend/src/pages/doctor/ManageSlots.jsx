import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Navbar from "../../components/common/Navbar";
import { CalendarIcon, ClockIcon, PlusIcon, CheckIcon } from "../../components/common/Icons";

const ManageSlots = () => {
  const [slots, setSlots] = useState([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSlots = async () => {
      try {
        const { data } = await API.get("/doctors/my-profile");
        setSlots(data.availableSlots || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSlots();
  }, []);

  const handleAdd = async () => {
    if (!date || !time) return setError("Please select both date and time.");
    setAdding(true);
    setError("");
    setSuccess("");
    try {
      const { data } = await API.put("/doctors/slots", { slots: [{ date, time }] });
      setSlots(data.availableSlots);
      setDate("");
      setTime("");
      setSuccess("Slot added successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add slot.");
    } finally {
      setAdding(false);
    }
  };

  const available = slots.filter(s => !s.isBooked);
  const booked = slots.filter(s => s.isBooked);

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content-md">
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--gray-900)", letterSpacing: "-0.02em", marginBottom: "0.4rem" }}>
          Manage Availability
        </h1>
        <p style={{ color: "var(--gray-500)", marginBottom: "2rem" }}>Add time slots for patients to book appointments</p>

        {/* Add Slot Card */}
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div style={{ padding: "1.75rem" }}>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--gray-800)", marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <PlusIcon size={18} color="var(--primary)" />
              Add New Slot
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
              <div className="form-group">
                <label className="form-label" htmlFor="slot-date">Date</label>
                <div style={{ position: "relative" }}>
                  <input
                    id="slot-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="form-input"
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="slot-time">Time</label>
                <input
                  id="slot-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="form-input"
                />
              </div>
            </div>

            {error && <div className="alert alert-error" style={{ marginBottom: "1rem" }}>{error}</div>}
            {success && <div className="alert alert-success" style={{ marginBottom: "1rem" }}>{success}</div>}

            <button
              id="add-slot-btn"
              onClick={handleAdd}
              disabled={adding}
              className="btn btn-primary"
            >
              {adding ? (
                <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                  Adding...
                </span>
              ) : (
                <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <PlusIcon size={16} />
                  Add Slot
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Slots Overview */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "3rem 0" }}>
            <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3, margin: "0 auto" }} />
          </div>
        ) : slots.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem 0", color: "var(--gray-400)" }}>
            <CalendarIcon size={48} color="var(--gray-200)" />
            <p style={{ marginTop: "0.75rem" }}>No slots added yet. Add your first slot above.</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem", marginBottom: "1.75rem" }}>
              {[
                { label: "Total Slots", value: slots.length, color: "var(--primary)" },
                { label: "Available", value: available.length, color: "var(--success)" },
                { label: "Booked", value: booked.length, color: "var(--warning)" },
              ].map((stat) => (
                <div key={stat.label} className="card" style={{ padding: "1.25rem", textAlign: "center" }}>
                  <div style={{ fontSize: "1.75rem", fontWeight: 800, color: stat.color, letterSpacing: "-0.02em" }}>{stat.value}</div>
                  <div style={{ fontSize: "0.82rem", color: "var(--gray-500)", marginTop: "0.2rem" }}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Available Slots */}
            {available.length > 0 && (
              <>
                <h3 style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--gray-700)", marginBottom: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Available ({available.length})
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "0.75rem", marginBottom: "1.75rem" }}>
                  {available.map((slot) => (
                    <div key={slot._id} style={{ background: "var(--success-bg)", borderRadius: 10, padding: "1rem", border: "1px solid var(--success-border)", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.88rem", fontWeight: 700, color: "var(--gray-800)" }}>
                        <CalendarIcon size={13} color="var(--success)" /> {slot.date}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem", color: "var(--gray-600)" }}>
                        <ClockIcon size={13} color="var(--success)" /> {slot.time}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.75rem", color: "var(--success)", fontWeight: 600, marginTop: "0.25rem" }}>
                        <CheckIcon size={12} color="var(--success)" strokeWidth={3} /> Available
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Booked Slots */}
            {booked.length > 0 && (
              <>
                <h3 style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--gray-700)", marginBottom: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Booked ({booked.length})
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "0.75rem" }}>
                  {booked.map((slot) => (
                    <div key={slot._id} style={{ background: "var(--danger-bg)", borderRadius: 10, padding: "1rem", border: "1px solid var(--danger-border)", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.88rem", fontWeight: 700, color: "var(--gray-800)" }}>
                        <CalendarIcon size={13} color="var(--danger)" /> {slot.date}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem", color: "var(--gray-600)" }}>
                        <ClockIcon size={13} color="var(--danger)" /> {slot.time}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "var(--danger)", fontWeight: 600, marginTop: "0.25rem" }}>
                        Booked
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ManageSlots;