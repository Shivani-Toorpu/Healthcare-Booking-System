import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import {
  StethoscopeIcon,
  UsersIcon,
  ActivityIcon,
  ArrowRightIcon,
  ShieldIcon,
} from "../../components/common/Icons";

import { useData } from "../../components/shared";
const AdminDashboard = () => {
  const stats = useData<Record<string, number>>("/admin/stats");
  const { user } = useAuth();

  const cards = [
    {
      id: "manage-doctors-card",
      icon: <StethoscopeIcon size={28} color="var(--primary)" />,
      title: "Manage Doctors",
      desc: "Review doctor registrations, approve or revoke their platform access.",
      cta: "View Doctors",
      path: "/admin/doctors",
      color: "var(--primary-lighter)",
    },
    {
      id: "manage-users-card",
      icon: <UsersIcon size={28} color="#7c3aed" />,
      title: "Manage Users",
      desc: "View all registered users (patients and doctors) and suspend accounts if needed.",
      cta: "View Users",
      path: "/admin/users",
      color: "#faf5ff",
    },
    {
      id: "all-appointments-card",
      icon: <ActivityIcon size={28} color="#0891b2" />,
      title: "All Appointments",
      desc: "Monitor all appointments across the platform with appointment summaries.",
      cta: "View Appointments",
      path: "/admin/appointments",
      color: "#ecfeff",
    },
  ];

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        {/* Welcome Banner */}
        <div
          className="welcome-banner"
          style={{
            background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
            marginBottom: "2rem",
          }}
        >
          <div
            style={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              alignItems: "center",
              gap: "1.25rem",
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                background: "rgba(255,255,255,0.12)",
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <ShieldIcon size={26} color="#fff" />
            </div>
            <div>
              <p
                style={{
                  fontSize: "0.85rem",
                  color: "rgba(255,255,255,0.6)",
                  fontWeight: 600,
                  marginBottom: "0.3rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Admin Panel
              </p>
              <h1
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: "#fff",
                  marginBottom: "0.2rem",
                  letterSpacing: "-0.01em",
                }}
              >
                Welcome, {user?.name}
              </h1>
              <p
                style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.95rem" }}
              >
                Manage the entire platform from here
              </p>
            </div>
          </div>
        </div>

        <div className="metrics">
          {stats.error ||
            Object.entries(stats.data || {}).map(([name, value]) => (
              <div className="card" key={name}>
                <strong>{value}</strong>
                {name}
              </div>
            ))}
        </div>
        <div className="grid-3" style={{ maxWidth: 900 }}>
          {cards.map((card) => (
            <Link
              key={card.id}
              id={card.id}
              className="card card-hover"
              to={card.path}
              style={{ cursor: "pointer" }}
            >
              <div style={{ padding: "2rem" }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 14,
                    background: card.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "1.25rem",
                  }}
                >
                  {card.icon}
                </div>
                <h2
                  style={{
                    fontSize: "1.05rem",
                    fontWeight: 700,
                    color: "var(--gray-800)",
                    marginBottom: "0.5rem",
                  }}
                >
                  {card.title}
                </h2>
                <p
                  style={{
                    fontSize: "0.88rem",
                    color: "var(--gray-500)",
                    lineHeight: 1.65,
                    marginBottom: "1.25rem",
                  }}
                >
                  {card.desc}
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    color: "var(--primary)",
                  }}
                >
                  {card.cta} <ArrowRightIcon size={15} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
