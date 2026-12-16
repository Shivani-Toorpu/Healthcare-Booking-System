import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API, { message } from "../api/axios";
import {
  CrossPlusIcon,
  UserIcon,
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  ArrowRightIcon,
  StethoscopeIcon,
} from "../components/common/Icons";

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { search } = useLocation();
  const specialty = new URLSearchParams(search).get("specialty");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "patient",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await API.post("/auth/register", formData);
      login(data);
      if (data.role === "doctor") navigate("/doctor/dashboard");
      else
        navigate(
          specialty
            ? "/patient/doctors?specialty=" + encodeURIComponent(specialty)
            : "/patient/dashboard",
        );
    } catch (err) {
      setError(message(err) || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout" style={s.page}>
      {/* Left Panel */}
      <div style={s.leftPanel}>
        <div style={s.leftBlob1} />
        <div style={s.leftBlob2} />
        <div style={s.leftContent}>
          <div style={s.brandMark}>
            <CrossPlusIcon size={28} color="#fff" />
            <span style={s.brandName}>HealthBook</span>
          </div>
          <h2 style={s.leftHeading}>Make time for care</h2>
          <p style={s.leftSub}>Choose how you want to use HealthBook.</p>

          <div style={s.roleCards}>
            <div style={s.roleCard}>
              <div style={s.roleCardIcon}>
                <UserIcon size={22} color="var(--primary)" />
              </div>
              <div>
                <div style={s.roleCardTitle}>As a Patient</div>
                <div style={s.roleCardDesc}>
                  Find doctors, book slots, track appointments
                </div>
              </div>
            </div>
            <div style={s.roleCard}>
              <div style={s.roleCardIcon}>
                <StethoscopeIcon size={22} color="var(--primary)" />
              </div>
              <div>
                <div style={s.roleCardTitle}>As a Doctor</div>
                <div style={s.roleCardDesc}>
                  Manage profile, availability, and patients
                </div>
              </div>
            </div>
          </div>

          <div style={s.stats}>
            {[
              ["01", "Register"],
              ["02", "Set up"],
              ["03", "Schedule"],
            ].map(([v, l]) => (
              <div key={l} style={s.stat}>
                <div style={s.statVal}>{v}</div>
                <div style={s.statLbl}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={s.rightPanel}>
        <div style={s.formBox}>
          <div className="auth-logo" style={s.mobileLogo}>
            <CrossPlusIcon size={20} color="var(--primary)" />
            <span>HealthBook</span>
          </div>

          <h1 style={s.formTitle}>Create your account</h1>
          <p style={s.formSub}>
            Start your healthcare journey today — it's free
          </p>

          {error && (
            <div
              role="alert"
              className="alert alert-error"
              style={{ marginBottom: "1.25rem" }}
            >
              {error}
            </div>
          )}

          {specialty && (
            <p className="search-intent">Patient search · {specialty}</p>
          )}
          <form onSubmit={handleSubmit} style={s.form} id="register-form">
            {/* Role Toggle */}
            <div>
              <label
                className="form-label"
                style={{ marginBottom: "0.6rem", display: "block" }}
              >
                I am registering as
              </label>
              <div style={s.roleToggle}>
                <button
                  type="button"
                  id="role-patient-btn"
                  aria-pressed={formData.role === "patient"}
                  onClick={() => setFormData({ ...formData, role: "patient" })}
                  style={{
                    ...s.roleToggleBtn,
                    ...(formData.role === "patient"
                      ? s.roleToggleBtnActive
                      : {}),
                  }}
                >
                  <UserIcon
                    size={18}
                    color={
                      formData.role === "patient"
                        ? "var(--primary)"
                        : "var(--gray-400)"
                    }
                  />
                  Patient
                </button>
                <button
                  type="button"
                  id="role-doctor-btn"
                  aria-pressed={formData.role === "doctor"}
                  onClick={() => setFormData({ ...formData, role: "doctor" })}
                  style={{
                    ...s.roleToggleBtn,
                    ...(formData.role === "doctor"
                      ? s.roleToggleBtnActive
                      : {}),
                  }}
                >
                  <StethoscopeIcon
                    size={18}
                    color={
                      formData.role === "doctor"
                        ? "var(--primary)"
                        : "var(--gray-400)"
                    }
                  />
                  Doctor
                </button>
              </div>
            </div>

            {/* Full Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">
                Full Name
              </label>
              <div style={s.inputWrap}>
                <div style={s.inputIcon}>
                  <UserIcon size={17} color="var(--gray-400)" />
                </div>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  required
                  className="form-input"
                  style={{ paddingLeft: "2.75rem" }}
                />
              </div>
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">
                Email Address
              </label>
              <div style={s.inputWrap}>
                <div style={s.inputIcon}>
                  <MailIcon size={17} color="var(--gray-400)" />
                </div>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  className="form-input"
                  style={{ paddingLeft: "2.75rem" }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">
                Password
              </label>
              <div style={s.inputWrap}>
                <div style={s.inputIcon}>
                  <LockIcon size={17} color="var(--gray-400)" />
                </div>
                <input
                  id="reg-password"
                  minLength={8}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min. 8 characters"
                  required
                  className="form-input"
                  style={{ paddingLeft: "2.75rem", paddingRight: "3rem" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={s.eyeBtn}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOffIcon size={17} color="var(--gray-400)" />
                  ) : (
                    <EyeIcon size={17} color="var(--gray-400)" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              id="register-submit-btn"
              style={{
                width: "100%",
                padding: "0.875rem",
                marginTop: "0.25rem",
                fontSize: "1rem",
              }}
            >
              {loading ? (
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <span
                    className="spinner"
                    style={{ width: 18, height: 18, borderWidth: 2 }}
                  />
                  Creating account...
                </span>
              ) : (
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  Create Free Account
                  <ArrowRightIcon size={18} />
                </span>
              )}
            </button>
          </form>

          <p style={s.formFooter}>
            Already have an account?{" "}
            <Link to={"/login" + search} style={s.footerLink}>
              Sign In
            </Link>
          </p>
          <p style={s.backLink}>
            <Link
              to="/"
              style={{ color: "var(--gray-400)", fontSize: "0.82rem" }}
            >
              ← Back to Home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const s: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", display: "grid", gridTemplateColumns: "1fr 1fr" },

  leftPanel: {
    background:
      "linear-gradient(155deg, var(--primary-darker) 0%, var(--primary) 50%, var(--accent) 100%)",
    padding: "3rem 3.5rem",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },
  leftBlob1: {
    position: "absolute",
    top: -80,
    right: -80,
    width: 280,
    height: 280,
    background: "rgba(255,255,255,0.07)",
    borderRadius: "50%",
  },
  leftBlob2: {
    position: "absolute",
    bottom: -100,
    left: -60,
    width: 320,
    height: 320,
    background: "rgba(255,255,255,0.05)",
    borderRadius: "50%",
  },
  leftContent: { position: "relative", zIndex: 1 },
  brandMark: {
    display: "flex",
    alignItems: "center",
    gap: "0.6rem",
    marginBottom: "2.5rem",
  },
  brandName: {
    fontSize: "1.5rem",
    fontWeight: 800,
    color: "#fff",
    letterSpacing: "-0.02em",
  },
  leftHeading: {
    fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)",
    fontWeight: 800,
    color: "#fff",
    lineHeight: 1.2,
    letterSpacing: "-0.02em",
    marginBottom: "1rem",
  },
  leftSub: {
    fontSize: "0.95rem",
    color: "rgba(255,255,255,0.75)",
    lineHeight: 1.75,
    marginBottom: "2rem",
  },

  roleCards: {
    display: "flex",
    flexDirection: "column",
    gap: "0.85rem",
    marginBottom: "2rem",
  },
  roleCard: {
    background: "rgba(255,255,255,0.12)",
    borderRadius: 12,
    padding: "1rem 1.25rem",
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    backdropFilter: "blur(8px)",
    border: "1px solid rgba(255,255,255,0.15)",
  },
  roleCardIcon: {
    width: 44,
    height: 44,
    background: "#fff",
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  roleCardTitle: {
    fontSize: "0.95rem",
    fontWeight: 700,
    color: "#fff",
    marginBottom: "0.2rem",
  },
  roleCardDesc: { fontSize: "0.82rem", color: "rgba(255,255,255,0.7)" },

  stats: { display: "flex", gap: "2rem" },
  stat: { textAlign: "center" },
  statVal: {
    fontSize: "1.6rem",
    fontWeight: 800,
    color: "#fff",
    letterSpacing: "-0.02em",
  },
  statLbl: {
    fontSize: "0.78rem",
    color: "rgba(255,255,255,0.6)",
    fontWeight: 500,
  },

  rightPanel: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#fff",
    padding: "2rem",
  },
  formBox: { width: "100%", maxWidth: 440 },
  mobileLogo: {
    display: "none",
    alignItems: "center",
    gap: "0.5rem",
    marginBottom: "2rem",
    fontSize: "1.25rem",
    fontWeight: 800,
    color: "var(--gray-900)",
  },
  formTitle: {
    fontSize: "2rem",
    fontWeight: 800,
    color: "var(--gray-900)",
    letterSpacing: "-0.02em",
    marginBottom: "0.4rem",
  },
  formSub: {
    fontSize: "0.95rem",
    color: "var(--gray-500)",
    marginBottom: "2rem",
  },
  form: { display: "flex", flexDirection: "column", gap: "1.25rem" },

  roleToggle: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "0.75rem",
  },
  roleToggleBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    padding: "0.85rem",
    borderRadius: 10,
    border: "1.5px solid var(--gray-200)",
    background: "var(--gray-50)",
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "var(--gray-500)",
    cursor: "pointer",
    transition: "all 0.2s",
    fontFamily: "var(--font-family)",
  },
  roleToggleBtnActive: {
    border: "1.5px solid var(--primary)",
    background: "var(--primary-lighter)",
    color: "var(--primary)",
    boxShadow: "0 0 0 3px rgba(2,132,199,0.1)",
  },
  inputWrap: { position: "relative" },
  inputIcon: {
    position: "absolute",
    left: "0.875rem",
    top: "50%",
    transform: "translateY(-50%)",
    display: "flex",
    alignItems: "center",
    pointerEvents: "none",
  },
  eyeBtn: {
    position: "absolute",
    right: "0.875rem",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    padding: 0,
  },

  formFooter: {
    textAlign: "center",
    marginTop: "1.75rem",
    fontSize: "0.92rem",
    color: "var(--gray-500)",
  },
  footerLink: { color: "var(--primary)", fontWeight: 600 },
  backLink: { textAlign: "center", marginTop: "1rem" },
};

export default Register;
