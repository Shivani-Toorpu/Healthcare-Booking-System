import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Navbar from "../../components/common/Navbar";
import { ArrowLeftIcon, CalendarIcon, ClockIcon, CheckIcon, BriefcaseIcon, LocationIcon, ClipboardIcon } from "../../components/common/Icons";

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const { data } = await API.get(`/doctors/${doctorId}`);
        setDoctor(data);
      } catch (err) {
        setError("Failed to load doctor details.");
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [doctorId]);

  const handleBook = async () => {
    if (!selectedSlot) return setError("Please select a time slot.");
    setBooking(true);
    setError("");
    try {
      await API.post("/appointments", {
        doctorId,
        date: selectedSlot.date,
        time: selectedSlot.time,
        notes,
      });
      setSuccess("Appointment booked successfully!");
      setTimeout(() => navigate("/patient/appointments"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed.");
    } finally {
      setBooking(false);
    }
  };

  const availableSlots = doctor?.availableSlots?.filter((s) => !s.isBooked) || [];

  if (loading) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "6rem 0" }}>
          <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content-md">
        {/* Back */}
        <button
          onClick={() => navigate("/patient/doctors")}
          style={{ display: "flex", alignItems: "center", gap: "0.4rem", background: "none", border: "none", color: "var(--gray-500)", fontSize: "0.9rem", fontWeight: 500, cursor: "pointer", marginBottom: "1.5rem", padding: 0 }}
        >
          <ArrowLeftIcon size={16} />
          Back to Doctors
        </button>

        {doctor && (
          <>
            {/* Doctor Profile Card */}
            <div className="card" style={{ marginBottom: "1.75rem", overflow: "hidden" }}>
              <div style={{ height: 6, background: "linear-gradient(90deg, var(--primary), var(--accent))" }} />
              <div style={{ padding: "1.75rem", display: "flex", gap: "1.5rem", alignItems: "center" }}>
                <div className="avatar avatar-xl">{doctor.user?.name?.charAt(0)}</div>
                <div>
                  <h1 style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--gray-900)", marginBottom: "0.3rem" }}>{doctor.user?.name}</h1>
                  <span className="badge badge-primary" style={{ marginBottom: "0.75rem", display: "inline-block" }}>{doctor.specialization}</span>
                  <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem", color: "var(--gray-500)" }}>
                      <BriefcaseIcon size={14} color="var(--gray-400)" />
                      {doctor.experience} years experience
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem", color: "var(--gray-500)" }}>
                      <span style={{ fontWeight: 700, color: "var(--gray-700)", fontSize: "0.95rem" }}>₹{doctor.fees}</span> consultation fee
                    </div>
                    {doctor.address && (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem", color: "var(--gray-500)" }}>
                        <LocationIcon size={14} color="var(--gray-400)" />
                        {doctor.address}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Slot Selection */}
            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <div style={{ padding: "1.75rem" }}>
                <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--gray-800)", marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <CalendarIcon size={18} color="var(--primary)" />
                  Select a Time Slot
                </h2>
                {availableSlots.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "2rem 0", color: "var(--gray-400)" }}>
                    <CalendarIcon size={36} color="var(--gray-200)" />
                    <p style={{ marginTop: "0.75rem" }}>No available slots at the moment.</p>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "0.75rem" }}>
                    {availableSlots.map((slot) => {
                      const isSelected = selectedSlot?._id === slot._id;
                      return (
                        <button
                          key={slot._id}
                          id={`slot-${slot._id}`}
                          onClick={() => setSelectedSlot(slot)}
                          style={{
                            padding: "0.9rem 0.75rem",
                            borderRadius: 10,
                            border: isSelected ? "2px solid var(--primary)" : "1.5px solid var(--gray-200)",
                            background: isSelected ? "var(--primary-light)" : "#fff",
                            cursor: "pointer",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "0.3rem",
                            transition: "all 0.15s",
                            fontFamily: "var(--font-family)",
                            boxShadow: isSelected ? "0 0 0 3px rgba(2,132,199,0.12)" : "none",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                            {isSelected && <CheckIcon size={13} color="var(--primary)" strokeWidth={3} />}
                            <span style={{ fontSize: "0.82rem", fontWeight: 700, color: isSelected ? "var(--primary)" : "var(--gray-700)" }}>{slot.date}</span>
                          </div>
                          <span style={{ fontSize: "0.88rem", fontWeight: 600, color: isSelected ? "var(--primary-dark)" : "var(--gray-500)" }}>
                            <ClockIcon size={12} color="currentColor" /> {slot.time}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <div style={{ padding: "1.75rem" }}>
                <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--gray-800)", marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <ClipboardIcon size={18} color="var(--primary)" />
                  Notes <span style={{ fontWeight: 400, color: "var(--gray-400)", fontSize: "0.85rem" }}>(optional)</span>
                </h2>
                <textarea
                  id="appointment-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe your symptoms or reason for the visit..."
                  className="form-textarea"
                  rows={4}
                />
              </div>
            </div>

            {/* Alerts */}
            {error && <div className="alert alert-error" style={{ marginBottom: "1rem" }}>{error}</div>}
            {success && <div className="alert alert-success" style={{ marginBottom: "1rem" }}>{success}</div>}

            {/* Confirm Button */}
            <button
              id="confirm-booking-btn"
              onClick={handleBook}
              disabled={booking || !selectedSlot}
              className="btn btn-primary btn-lg"
              style={{ width: "100%" }}
            >
              {booking ? (
                <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                  Booking...
                </span>
              ) : "Confirm Appointment"}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default BookAppointment;