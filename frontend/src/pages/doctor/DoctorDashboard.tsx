import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import {
  ClipboardIcon,
  CalendarIcon,
  StethoscopeIcon,
  ArrowRightIcon,
} from "../../components/common/Icons";

import { useData } from "../../components/shared";
const DoctorDashboard = () => {
  const me = useData<import("../../types").Account>("/me");
  const { user } = useAuth();

  const cards = [
    {
      id: "appointments-card",
      icon: <ClipboardIcon size={28} color="var(--primary)" />,
      title: "Appointments",
      desc: "View and manage patient appointments. Confirm or cancel pending bookings.",
      cta: "View Appointments",
      path: "/doctor/appointments",
      color: "var(--primary-lighter)",
    },
    {
      id: "manage-slots-card",
      icon: <CalendarIcon size={28} color="#7c3aed" />,
      title: "Manage Slots",
      desc: "Set weekly hours, breaks and days off.",
      cta: "Manage Availability",
      path: "/doctor/slots",
      color: "#faf5ff",
    },
    {
      id: "profile-card",
      icon: <StethoscopeIcon size={28} color="#0891b2" />,
      title: "My Profile",
      desc: "Set up or update your specialization, fees, and clinic information.",
      cta: "Update Profile",
      path: "/doctor/profile",
      color: "#ecfeff",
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
              Doctor Portal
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
              Welcome, Dr. {user?.name?.split(" ")[0]}
            </h1>
            <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.97rem" }}>
              {me.error ||
                (me.data?.isApproved
                  ? "Approved · Manage your appointments and availability"
                  : me.data?.rejected
                    ? "Registration rejected. Contact the administrator."
                    : "Complete your profile for approval. Patients can book once approved.")}
            </p>
          </div>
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

export default DoctorDashboard;
