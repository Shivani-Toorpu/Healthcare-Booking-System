import { useNavigate } from "react-router-dom";
import {
  ShieldIcon,
  HomeIcon,
  ArrowLeftIcon,
} from "../components/common/Icons";

const Unauthorized = () => {
  const navigate = useNavigate();
  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.iconWrap}>
          <ShieldIcon size={40} color="var(--danger)" />
        </div>
        <h1 style={s.code}>403</h1>
        <h2 style={s.title}>Access Denied</h2>
        <p style={s.desc}>
          You don't have permission to view this page. Please make sure you're
          signed in with the correct account type.
        </p>
        <div style={s.actions}>
          <button onClick={() => navigate(-1)} className="btn btn-outline">
            <ArrowLeftIcon size={18} />
            Go Back
          </button>
          <button onClick={() => navigate("/")} className="btn btn-primary">
            <HomeIcon size={18} />
            Home
          </button>
        </div>
      </div>
    </div>
  );
};

const s: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--gray-50)",
    padding: "2rem",
  },
  card: {
    background: "#fff",
    borderRadius: 20,
    padding: "3rem 2.5rem",
    maxWidth: 480,
    width: "100%",
    textAlign: "center",
    boxShadow: "var(--shadow-lg)",
    border: "1px solid var(--gray-100)",
  },
  iconWrap: {
    width: 80,
    height: 80,
    background: "var(--danger-bg)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 1.5rem",
    border: "1px solid var(--danger-border)",
  },
  code: {
    fontSize: "4rem",
    fontWeight: 900,
    color: "var(--danger)",
    lineHeight: 1,
    marginBottom: "0.5rem",
    letterSpacing: "-0.04em",
  },
  title: {
    fontSize: "1.5rem",
    fontWeight: 700,
    color: "var(--gray-800)",
    marginBottom: "1rem",
  },
  desc: {
    fontSize: "0.97rem",
    color: "var(--gray-500)",
    lineHeight: 1.75,
    marginBottom: "2rem",
  },
  actions: { display: "flex", gap: "1rem", justifyContent: "center" },
};

export default Unauthorized;
