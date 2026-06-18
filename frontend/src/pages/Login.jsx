import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import { CrossPlusIcon, MailIcon, LockIcon, EyeIcon, EyeOffIcon, ArrowRightIcon, HeartFilledIcon } from "../components/common/Icons";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await API.post("/auth/login", formData);
      login(data);
      if (data.role === "admin") navigate("/admin/dashboard");
      else if (data.role === "doctor") navigate("/doctor/dashboard");
      else navigate("/patient/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      {/* Left Panel */}
      <div style={s.leftPanel}>
        <div style={s.leftBlob1} />
        <div style={s.leftBlob2} />
        <div style={s.leftContent}>
          <div style={s.brandMark}>
            <CrossPlusIcon size={28} color="#fff" />
            <span style={s.brandName}>HealthBook</span>
          </div>
          <h2 style={s.leftHeading}>Healthcare at your fingertips</h2>
          <p style={s.leftSub}>Connect with top verified specialists, book appointments instantly, and manage your health journey — all from one place.</p>
          <div style={s.leftFeatures}>
            {["500+ Verified Doctors", "Book in 60 seconds", "Secure & Private"].map((f) => (
              <div key={f} style={s.leftFeature}>
                <div style={s.checkCircle}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <span>{f}</span>
              </div>
            ))}
          </div>
          <div style={s.leftTestimonial}>
            <div style={s.testimonialStars}>
              {[1,2,3,4,5].map(i => (
                <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" strokeWidth="0">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              ))}
            </div>
            <p style={s.testimonialQ}>"Booked a cardiologist in under 2 minutes. Incredibly smooth experience!"</p>
            <div style={s.testimonialName}>— Priya S., Patient</div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={s.rightPanel}>
        <div style={s.formBox}>
          {/* Mobile logo */}
          <div style={s.mobileLogo}>
            <CrossPlusIcon size={20} color="var(--primary)" />
            <span style={s.mobileLogoText}>HealthBook</span>
          </div>

          <h1 style={s.formTitle}>Welcome back</h1>
          <p style={s.formSub}>Sign in to continue to your account</p>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: "1.25rem" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={s.form} id="login-form">
            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <div style={s.inputWrap}>
                <div style={s.inputIcon}><MailIcon size={17} color="var(--gray-400)" /></div>
                <input
                  id="login-email"
                  type="email"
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
              <label className="form-label" htmlFor="login-password">Password</label>
              <div style={s.inputWrap}>
                <div style={s.inputIcon}><LockIcon size={17} color="var(--gray-400)" /></div>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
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
                  {showPassword ? <EyeOffIcon size={17} color="var(--gray-400)" /> : <EyeIcon size={17} color="var(--gray-400)" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              id="login-submit-btn"
              style={{ width: "100%", padding: "0.875rem", marginTop: "0.5rem", fontSize: "1rem" }}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                  Signing in...
                </span>
              ) : (
                <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  Sign In
                  <ArrowRightIcon size={18} />
                </span>
              )}
            </button>
          </form>

          <p style={s.formFooter}>
            Don't have an account?{" "}
            <Link to="/register" style={s.footerLink}>Create one free</Link>
          </p>

          <p style={s.backLink}>
            <Link to="/" style={{ color: "var(--gray-400)", fontSize: "0.82rem" }}>← Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const s = {
  page: {
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
  },

  /* Left panel */
  leftPanel: {
    background: "linear-gradient(155deg, var(--primary-darker) 0%, var(--primary) 50%, var(--accent) 100%)",
    padding: "3rem 3.5rem",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },
  leftBlob1: {
    position: "absolute", top: -80, right: -80,
    width: 280, height: 280,
    background: "rgba(255,255,255,0.07)", borderRadius: "50%",
  },
  leftBlob2: {
    position: "absolute", bottom: -100, left: -60,
    width: 320, height: 320,
    background: "rgba(255,255,255,0.05)", borderRadius: "50%",
  },
  leftContent: { position: "relative", zIndex: 1 },
  brandMark: {
    display: "flex", alignItems: "center", gap: "0.6rem",
    marginBottom: "3rem",
  },
  brandName: { fontSize: "1.5rem", fontWeight: 800, color: "#fff", letterSpacing: "-0.02em" },
  leftHeading: {
    fontSize: "clamp(1.75rem, 3vw, 2.4rem)",
    fontWeight: 800, color: "#fff",
    lineHeight: 1.15, letterSpacing: "-0.02em",
    marginBottom: "1rem",
  },
  leftSub: { fontSize: "0.97rem", color: "rgba(255,255,255,0.75)", lineHeight: 1.75, marginBottom: "2rem" },
  leftFeatures: { display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "2.5rem" },
  leftFeature: { display: "flex", alignItems: "center", gap: "0.75rem", color: "rgba(255,255,255,0.9)", fontSize: "0.92rem", fontWeight: 500 },
  checkCircle: {
    width: 24, height: 24, borderRadius: "50%",
    background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  leftTestimonial: {
    background: "rgba(255,255,255,0.1)",
    borderRadius: 14, padding: "1.25rem 1.5rem",
    backdropFilter: "blur(8px)",
  },
  testimonialStars: { display: "flex", gap: "0.2rem", marginBottom: "0.75rem" },
  testimonialQ: { fontSize: "0.9rem", color: "rgba(255,255,255,0.88)", lineHeight: 1.7, fontStyle: "italic", marginBottom: "0.5rem" },
  testimonialName: { fontSize: "0.82rem", color: "rgba(255,255,255,0.6)", fontWeight: 600 },

  /* Right panel */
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
    alignItems: "center", gap: "0.5rem",
    marginBottom: "2rem",
    fontSize: "1.25rem", fontWeight: 800, color: "var(--gray-900)",
  },
  mobileLogoText: { fontSize: "1.25rem", fontWeight: 800, color: "var(--gray-900)" },
  formTitle: {
    fontSize: "2rem", fontWeight: 800, color: "var(--gray-900)",
    letterSpacing: "-0.02em", marginBottom: "0.4rem",
  },
  formSub: { fontSize: "0.95rem", color: "var(--gray-500)", marginBottom: "2rem" },
  form: { display: "flex", flexDirection: "column", gap: "1.25rem" },
  inputWrap: { position: "relative" },
  inputIcon: {
    position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)",
    display: "flex", alignItems: "center", pointerEvents: "none",
  },
  eyeBtn: {
    position: "absolute", right: "0.875rem", top: "50%", transform: "translateY(-50%)",
    background: "none", border: "none", cursor: "pointer",
    display: "flex", alignItems: "center", padding: 0,
  },
  formFooter: {
    textAlign: "center", marginTop: "1.75rem",
    fontSize: "0.92rem", color: "var(--gray-500)",
  },
  footerLink: { color: "var(--primary)", fontWeight: 600 },
  backLink: { textAlign: "center", marginTop: "1rem" },
};

export default Login;