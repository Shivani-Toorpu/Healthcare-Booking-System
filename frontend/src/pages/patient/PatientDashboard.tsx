import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import {
  SearchIcon,
  CalendarIcon,
  ArrowRightIcon,
} from "../../components/common/Icons";

const PatientDashboard = () => {
  const { user } = useAuth();

  const cards = [
    {
      id: "find-doctors-card",
      icon: <SearchIcon size={28} color="var(--primary)" />,
      title: "Find Doctors",
      desc: "Browse approved doctors by name or specialization and book an appointment.",
      cta: "Browse Doctors",
      path: "/patient/doctors",
      color: "var(--primary-lighter)",
    },
    {
      id: "my-appointments-card",
      icon: <CalendarIcon size={28} color="#7c3aed" />,
      title: "My Appointments",
      desc: "View, track, and manage all your upcoming and past appointments.",
      cta: "View Appointments",
      path: "/patient/appointments",
      color: "#faf5ff",
    },
  ];

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        {/* Welcome Banner */}
        <div className="welcome-banner" style={{ marginBottom: "2rem" }}>
          <div style={{ position: "relative", zIndex: 1 }}>
            <p
              style={{
                fontSize: "0.85rem",
                color: "rgba(255,255,255,0.7)",
                fontWeight: 600,
                marginBottom: "0.4rem",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Patient Portal
            </p>
            <h1
              style={{
                fontSize: "1.75rem",
                fontWeight: 800,
                color: "#fff",
                marginBottom: "0.4rem",
                letterSpacing: "-0.01em",
              }}
            >
              Welcome back, {user?.name?.split(" ")[0]} 👋
            </h1>
            <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.97rem" }}>
              What would you like to do today?
            </p>
          </div>
        </div>

        {/* Quick Action Cards */}
        <div className="grid-2" style={{ maxWidth: 720 }}>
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
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: "var(--gray-800)",
                    marginBottom: "0.5rem",
                  }}
                >
                  {card.title}
                </h2>
                <p
                  style={{
                    fontSize: "0.9rem",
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

export default PatientDashboard;
