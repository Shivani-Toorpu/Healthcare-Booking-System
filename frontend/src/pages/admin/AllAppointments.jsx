import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Navbar from "../../components/common/Navbar";
import { CalendarIcon, ClockIcon, ActivityIcon, ArrowRightIcon } from "../../components/common/Icons";

const STATUS_TABS = ["All", "Pending", "Confirmed", "Cancelled"];

const AllAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data } = await API.get("/admin/appointments");
        setAppointments(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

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
      <div className="page-content">
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--gray-900)", letterSpacing: "-0.02em", marginBottom: "0.4rem" }}>
          All Appointments
        </h1>
        <p style={{ color: "var(--gray-500)", marginBottom: "2rem" }}>Platform-wide appointment overview with full details</p>

        {/* Stats */}
        {!loading && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
            {[
              { label: "Total", value: appointments.length, color: "var(--primary)" },
              { label: "Pending", value: appointments.filter(a => a.status === "pending").length, color: "var(--warning)" },
              { label: "Confirmed", value: appointments.filter(a => a.status === "confirmed").length, color: "var(--success)" },
              { label: "Cancelled", value: appointments.filter(a => a.status === "cancelled").length, color: "var(--danger)" },
            ].map((stat) => (
              <div key={stat.label} className="card" style={{ padding: "1.25rem", textAlign: "center" }}>
                <div style={{ fontSize: "1.75rem", fontWeight: 800, color: stat.color }}>{stat.value}</div>
                <div style={{ fontSize: "0.82rem", color: "var(--gray-500)", marginTop: "0.2rem" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        )}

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
            <ActivityIcon size={48} color="var(--gray-200)" />
            <p style={{ marginTop: "1rem", color: "var(--gray-500)" }}>No {activeTab !== "All" ? activeTab.toLowerCase() + " " : ""}appointments found.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {filtered.map((appt) => {
              const ss = statusStyles[appt.status] || statusStyles.pending;
              return (
                <div
                  key={appt._id}
                  className="card"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", padding: "1.35rem 1.5rem", flexWrap: "wrap", borderLeft: `4px solid ${ss.border}` }}
                >
                  <div>
                    {/* Patient → Doctor */}
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.5rem" }}>
                      <div className="avatar" style={{ width: 32, height: 32, fontSize: "0.75rem" }}>{appt.patient?.name?.charAt(0) || "P"}</div>
                      <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--gray-800)" }}>{appt.patient?.name}</span>
                      <ArrowRightIcon size={14} color="var(--gray-300)" />
                      <div className="avatar" style={{ width: 32, height: 32, fontSize: "0.75rem", background: "linear-gradient(135deg, #dbeafe, #bfdbfe)", color: "#1d4ed8" }}>{appt.doctor?.user?.name?.charAt(0) || "D"}</div>
                      <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--gray-800)" }}>{appt.doctor?.user?.name}</span>
                    </div>
                    <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "0.8rem", color: "var(--primary)", fontWeight: 600 }}>{appt.doctor?.specialization}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.8rem", color: "var(--gray-500)" }}>
                        <CalendarIcon size={12} /> {appt.date}
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.8rem", color: "var(--gray-500)" }}>
                        <ClockIcon size={12} /> {appt.time}
                      </span>
                      <span style={{ fontSize: "0.8rem", color: "var(--gray-400)" }}>{appt.patient?.email}</span>
                    </div>
                    {appt.notes && (
                      <p style={{ fontSize: "0.8rem", color: "var(--gray-400)", marginTop: "0.4rem", fontStyle: "italic" }}>"{appt.notes}"</p>
                    )}
                  </div>
                  <span className={`badge ${ss.badge}`} style={{ flexShrink: 0 }}>{appt.status}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllAppointments;