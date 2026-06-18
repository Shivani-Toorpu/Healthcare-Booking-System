import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Navbar from "../../components/common/Navbar";
import { CalendarIcon, ClockIcon, MailIcon, ClipboardIcon, CheckIcon, XIcon } from "../../components/common/Icons";

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data } = await API.get("/appointments/doctor");
        setAppointments(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  const handleStatus = async (id, status) => {
    try {
      await API.put(`/appointments/${id}/status`, { status });
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status } : a))
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status.");
    }
  };

  const STATUS_TABS = ["All", "Pending", "Confirmed", "Cancelled"];
  const filtered = activeTab === "All"
    ? appointments
    : appointments.filter((a) => a.status === activeTab.toLowerCase());

  const statusStyles = {
    pending: { badge: "badge-pending", border: "var(--warning)" },
    confirmed: { badge: "badge-confirmed", border: "var(--success)" },
    cancelled: { badge: "badge-cancelled", border: "var(--danger)" },
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content-md">
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--gray-900)", letterSpacing: "-0.02em", marginBottom: "0.4rem" }}>
          Patient Appointments
        </h1>
        <p style={{ color: "var(--gray-500)", marginBottom: "1.75rem" }}>Review and respond to appointment requests</p>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "0.4rem", marginBottom: "1.75rem", borderBottom: "1.5px solid var(--gray-100)" }}>
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                background: "none", border: "none", padding: "0.6rem 1.1rem",
                fontSize: "0.88rem", fontWeight: 600, cursor: "pointer",
                color: activeTab === tab ? "var(--primary)" : "var(--gray-500)",
                borderBottom: activeTab === tab ? "2px solid var(--primary)" : "2px solid transparent",
                marginBottom: "-1.5px", transition: "all 0.15s", fontFamily: "var(--font-family)",
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3, margin: "0 auto" }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <ClipboardIcon size={48} color="var(--gray-200)" />
            <p style={{ marginTop: "1rem", color: "var(--gray-500)" }}>No {activeTab !== "All" ? activeTab.toLowerCase() + " " : ""}appointments.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {filtered.map((appt) => {
              const ss = statusStyles[appt.status] || statusStyles.pending;
              return (
                <div
                  key={appt._id}
                  className="card"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", padding: "1.5rem", borderLeft: `4px solid ${ss.border}` }}
                >
                  <div style={{ display: "flex", gap: "1.25rem", alignItems: "flex-start" }}>
                    <div className="avatar avatar-lg">{appt.patient?.name?.charAt(0) || "P"}</div>
                    <div>
                      <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--gray-800)", marginBottom: "0.2rem" }}>
                        {appt.patient?.name}
                      </h2>
                      <p style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.82rem", color: "var(--gray-500)", marginBottom: "0.5rem" }}>
                        <MailIcon size={13} /> {appt.patient?.email}
                      </p>
                      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.82rem", color: "var(--gray-500)" }}>
                          <CalendarIcon size={13} /> {appt.date}
                        </span>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.82rem", color: "var(--gray-500)" }}>
                          <ClockIcon size={13} /> {appt.time}
                        </span>
                      </div>
                      {appt.notes && (
                        <p style={{ fontSize: "0.82rem", color: "var(--gray-400)", marginTop: "0.4rem", fontStyle: "italic" }}>"{appt.notes}"</p>
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.75rem", flexShrink: 0 }}>
                    <span className={`badge ${ss.badge}`}>{appt.status}</span>
                    {appt.status === "pending" && (
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button
                          id={`confirm-btn-${appt._id}`}
                          onClick={() => handleStatus(appt._id, "confirmed")}
                          className="btn btn-success btn-sm"
                        >
                          <CheckIcon size={13} />
                          Confirm
                        </button>
                        <button
                          id={`cancel-btn-${appt._id}`}
                          onClick={() => handleStatus(appt._id, "cancelled")}
                          className="btn btn-danger btn-sm"
                        >
                          <XIcon size={13} />
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorAppointments;