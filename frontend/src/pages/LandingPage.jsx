import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  CrossPlusIcon, ArrowRightIcon, CheckIcon, HeartFilledIcon, StarIcon,
  CalendarIcon, ShieldIcon, SearchIcon, ClockIcon, UserIcon, ActivityIcon
} from "../components/common/Icons";

/* ---------- Static Data ---------- */
const features = [
  {
    icon: <SearchIcon size={28} color="var(--primary)" />,
    title: "Find Specialists",
    desc: "Browse hundreds of verified doctors by specialization, experience, and fees — instantly.",
  },
  {
    icon: <CalendarIcon size={28} color="var(--primary)" />,
    title: "Book Instantly",
    desc: "See real-time availability and book a slot in seconds. No calls, no waiting on hold.",
  },
  {
    icon: <ShieldIcon size={28} color="var(--primary)" />,
    title: "Secure & Private",
    desc: "Your medical data and appointments are protected with industry-standard encryption.",
  },
  {
    icon: <ActivityIcon size={28} color="var(--primary)" />,
    title: "Track Your Health",
    desc: "View your full appointment history, statuses, and doctor notes in one clean dashboard.",
  },
  {
    icon: <ClockIcon size={28} color="var(--primary)" />,
    title: "24/7 Availability",
    desc: "Book appointments any time of day — our platform is always on, always ready.",
  },
  {
    icon: <HeartFilledIcon size={28} color="var(--primary)" />,
    title: "Verified Doctors",
    desc: "Every doctor on HealthBook is reviewed and approved by our admin team before going live.",
  },
];

const steps = [
  {
    num: "01",
    title: "Create Your Account",
    desc: "Sign up as a patient in under 60 seconds. No paperwork, no hassle.",
  },
  {
    num: "02",
    title: "Find the Right Doctor",
    desc: "Search by specialization or name. Compare experience, fees, and availability.",
  },
  {
    num: "03",
    title: "Book & Get Confirmed",
    desc: "Pick a time slot, add notes, and confirm. The doctor accepts and you're all set.",
  },
];

const specializations = [
  "Cardiology", "Dermatology", "Neurology", "Orthopedics",
  "Pediatrics", "Oncology", "Psychiatry", "Ophthalmology",
  "Gynecology", "Gastroenterology", "ENT", "Urology",
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Patient",
    rating: 5,
    text: "Booked a cardiologist in 2 minutes. The whole experience was seamless — from search to confirmed appointment. Absolutely love this platform!",
    initials: "PS",
  },
  {
    name: "Rohan Mehta",
    role: "Patient",
    rating: 5,
    text: "I've been using HealthBook for 6 months. The doctor profiles are detailed and the booking is instant. Way better than calling clinics.",
    initials: "RM",
  },
  {
    name: "Ananya Iyer",
    role: "Patient",
    rating: 5,
    text: "Managing my family's appointments has never been easier. The status tracking and cancellation feature save so much time.",
    initials: "AI",
  },
];

const stats = [
  { value: "500+", label: "Verified Doctors" },
  { value: "50K+", label: "Appointments Booked" },
  { value: "4.9★", label: "Average Rating" },
  { value: "12+", label: "Specializations" },
];

/* ---------- Component ---------- */
const LandingPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGetStarted = () => {
    if (user) {
      navigate(`/${user.role}/dashboard`);
    } else {
      navigate("/register");
    }
  };

  return (
    <div style={{ background: "#fff", overflowX: "hidden" }}>
      {/* ===== NAVBAR ===== */}
      <header style={s.header}>
        <div style={s.headerInner}>
          <div style={s.logo}>
            <CrossPlusIcon size={22} color="var(--primary)" />
            <span style={s.logoText}>Health<span style={{ color: "var(--primary)" }}>Book</span></span>
          </div>
          <div style={s.headerActions}>
            <button onClick={() => navigate("/login")} style={s.loginBtn}>Sign In</button>
            <button onClick={() => navigate("/register")} className="btn btn-primary" style={{ padding: "0.55rem 1.25rem" }}>
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* ===== HERO ===== */}
      <section style={s.hero}>
        {/* Background blobs */}
        <div style={s.blobTL} />
        <div style={s.blobBR} />

        <div style={s.heroInner}>
          <div style={s.heroText} className="animate-fadeInUp">
            <div style={s.heroPill}>
              <HeartFilledIcon size={14} color="var(--primary)" />
              <span>Trusted by 50,000+ patients</span>
            </div>
            <h1 style={s.heroHeading}>
              Your Health,<br />
              <span style={s.heroHeadingAccent}>Booked Instantly</span>
            </h1>
            <p style={s.heroSub}>
              Connect with verified specialist doctors, check real-time availability, and book appointments online — all in one place. No phone calls. No waiting rooms.
            </p>
            <div style={s.heroCTAs}>
              <button onClick={handleGetStarted} className="btn btn-primary btn-lg" id="hero-cta-primary">
                Book an Appointment
                <ArrowRightIcon size={18} />
              </button>
              <button onClick={() => navigate("/login")} className="btn btn-outline btn-lg" id="hero-cta-secondary">
                Sign In
              </button>
            </div>
            <div style={s.heroTrust}>
              {["No credit card needed", "Free to register", "Cancel anytime"].map((t) => (
                <div key={t} style={s.trustItem}>
                  <CheckIcon size={14} color="var(--success)" strokeWidth={3} />
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={s.heroImageWrap} className="animate-fadeIn">
            <img src="/hero.png" alt="Doctor booking illustration" style={s.heroImg} />
          </div>
        </div>

        {/* Stats bar */}
        <div style={s.statsBar}>
          {stats.map((stat) => (
            <div key={stat.label} style={s.statItem}>
              <div style={s.statValue}>{stat.value}</div>
              <div style={s.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section style={s.featuresSection}>
        <div className="container">
          <div style={s.sectionHeader}>
            <p style={s.sectionEyebrow}>Why HealthBook?</p>
            <h2 style={s.sectionTitle}>Everything you need for better healthcare</h2>
            <p style={s.sectionSub}>
              A complete platform designed to make booking and managing appointments effortless — for patients and doctors alike.
            </p>
          </div>
          <div style={s.featuresGrid}>
            {features.map((f) => (
              <div key={f.title} style={s.featureCard} className="card card-hover">
                <div style={s.featureIconWrap}>{f.icon}</div>
                <h3 style={s.featureTitle}>{f.title}</h3>
                <p style={s.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section style={s.howSection}>
        <div className="container">
          <div style={s.sectionHeader}>
            <p style={s.sectionEyebrow}>How It Works</p>
            <h2 style={s.sectionTitle}>Three steps to your next appointment</h2>
          </div>
          <div style={s.stepsGrid}>
            {steps.map((step, i) => (
              <div key={step.num} style={s.stepCard}>
                <div style={s.stepNum}>{step.num}</div>
                {i < steps.length - 1 && <div style={s.stepArrow}><ArrowRightIcon size={20} color="var(--gray-300)" /></div>}
                <h3 style={s.stepTitle}>{step.title}</h3>
                <p style={s.stepDesc}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SPECIALIZATIONS ===== */}
      <section style={s.specSection}>
        <div className="container">
          <div style={s.sectionHeader}>
            <p style={s.sectionEyebrow}>Specialists Available</p>
            <h2 style={s.sectionTitle}>Find care for every health need</h2>
          </div>
          <div style={s.specGrid}>
            {specializations.map((spec) => (
              <button
                key={spec}
                onClick={() => navigate("/register")}
                style={s.specPill}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section style={s.testimonialsSection}>
        <div className="container">
          <div style={s.sectionHeader}>
            <p style={s.sectionEyebrow}>Patient Stories</p>
            <h2 style={s.sectionTitle}>What our patients say</h2>
          </div>
          <div style={s.testimonialsGrid}>
            {testimonials.map((t) => (
              <div key={t.name} style={s.testimonialCard} className="card">
                <div style={s.testimonialStars}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <StarIcon key={i} size={16} color="#f59e0b" filled />
                  ))}
                </div>
                <p style={s.testimonialText}>"{t.text}"</p>
                <div style={s.testimonialAuthor}>
                  <div style={s.testimonialAvatar}>{t.initials}</div>
                  <div>
                    <div style={s.testimonialName}>{t.name}</div>
                    <div style={s.testimonialRole}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA BANNER ===== */}
      <section style={s.ctaSection}>
        <div className="container">
          <div style={s.ctaBox}>
            <div style={s.ctaBlob1} />
            <div style={s.ctaBlob2} />
            <h2 style={s.ctaTitle}>Ready to take control of your health?</h2>
            <p style={s.ctaSub}>Join thousands of patients who trust HealthBook for their healthcare needs.</p>
            <div style={s.ctaBtns}>
              <button onClick={() => navigate("/register")} className="btn btn-lg" style={s.ctaBtn} id="cta-register">
                Create Free Account
                <ArrowRightIcon size={18} />
              </button>
              <button onClick={() => navigate("/login")} className="btn btn-lg btn-outline" style={{ background: "rgba(255,255,255,0.1)", borderColor: "rgba(255,255,255,0.4)", color: "#fff" }}>
                Sign In
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer style={s.footer}>
        <div className="container">
          <div style={s.footerTop}>
            <div style={s.footerBrand}>
              <div style={s.footerLogo}>
                <CrossPlusIcon size={20} color="var(--primary)" />
                <span style={s.footerLogoText}>Health<span style={{ color: "var(--primary)" }}>Book</span></span>
              </div>
              <p style={s.footerTagline}>
                Connecting patients with the best healthcare professionals — easily, safely, and instantly.
              </p>
            </div>
            <div style={s.footerLinks}>
              <div style={s.footerCol}>
                <div style={s.footerColTitle}>Platform</div>
                <button onClick={() => navigate("/register")} style={s.footerLink}>Find Doctors</button>
                <button onClick={() => navigate("/register")} style={s.footerLink}>Book Appointment</button>
                <button onClick={() => navigate("/login")} style={s.footerLink}>Sign In</button>
              </div>
              <div style={s.footerCol}>
                <div style={s.footerColTitle}>Company</div>
                <span style={s.footerLinkPlain}>About Us</span>
                <span style={s.footerLinkPlain}>Privacy Policy</span>
                <span style={s.footerLinkPlain}>Terms of Service</span>
              </div>
            </div>
          </div>
          <div style={s.footerBottom}>
            <span>© {new Date().getFullYear()} HealthBook. All rights reserved.</span>
            <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
              Made with <HeartFilledIcon size={14} color="var(--danger)" /> for better healthcare
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

/* ---------- Styles ---------- */
const s = {
  /* Header */
  header: {
    position: "sticky",
    top: 0,
    background: "rgba(255,255,255,0.95)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid var(--gray-100)",
    zIndex: 1000,
    padding: "0 1.5rem",
  },
  headerInner: {
    maxWidth: 1140,
    margin: "0 auto",
    height: 68,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    cursor: "pointer",
  },
  logoText: {
    fontSize: "1.35rem",
    fontWeight: 800,
    color: "var(--gray-900)",
    letterSpacing: "-0.02em",
  },
  headerActions: { display: "flex", alignItems: "center", gap: "0.75rem" },
  loginBtn: {
    background: "none",
    border: "none",
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "var(--gray-600)",
    cursor: "pointer",
    padding: "0.5rem 1rem",
    borderRadius: "var(--radius-md)",
    transition: "background var(--transition-base)",
  },

  /* Hero */
  hero: {
    background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 40%, #f8fafc 100%)",
    padding: "5rem 1.5rem 0",
    position: "relative",
    overflow: "hidden",
  },
  blobTL: {
    position: "absolute",
    top: -100,
    left: -100,
    width: 400,
    height: 400,
    background: "radial-gradient(circle, rgba(2,132,199,0.12) 0%, transparent 70%)",
    borderRadius: "50%",
  },
  blobBR: {
    position: "absolute",
    bottom: -80,
    right: -80,
    width: 350,
    height: 350,
    background: "radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)",
    borderRadius: "50%",
  },
  heroInner: {
    maxWidth: 1140,
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "3rem",
    alignItems: "center",
    paddingBottom: "3rem",
  },
  heroText: { position: "relative", zIndex: 2 },
  heroPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.4rem",
    background: "var(--primary-light)",
    color: "var(--primary-dark)",
    padding: "0.4rem 1rem",
    borderRadius: "var(--radius-full)",
    fontSize: "0.82rem",
    fontWeight: 600,
    marginBottom: "1.5rem",
    border: "1px solid #bae6fd",
  },
  heroHeading: {
    fontSize: "clamp(2.6rem, 5vw, 4rem)",
    fontWeight: 800,
    lineHeight: 1.08,
    letterSpacing: "-0.03em",
    color: "var(--gray-900)",
    marginBottom: "1.25rem",
  },
  heroHeadingAccent: {
    background: "linear-gradient(135deg, var(--primary), var(--accent))",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
  heroSub: {
    fontSize: "1.1rem",
    color: "var(--gray-500)",
    lineHeight: 1.7,
    marginBottom: "2rem",
    maxWidth: 480,
  },
  heroCTAs: { display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "1.5rem" },
  heroTrust: { display: "flex", gap: "1.25rem", flexWrap: "wrap" },
  trustItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.35rem",
    fontSize: "0.85rem",
    color: "var(--gray-500)",
    fontWeight: 500,
  },
  heroImageWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  heroImg: {
    width: "100%",
    maxWidth: 520,
    borderRadius: 24,
    boxShadow: "0 24px 64px rgba(2, 132, 199, 0.18)",
  },
  statsBar: {
    maxWidth: 1140,
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "1px",
    background: "var(--gray-200)",
    borderRadius: "16px 16px 0 0",
    overflow: "hidden",
    boxShadow: "var(--shadow-md)",
  },
  statItem: {
    background: "#fff",
    padding: "1.5rem 1rem",
    textAlign: "center",
  },
  statValue: {
    fontSize: "1.75rem",
    fontWeight: 800,
    color: "var(--primary)",
    letterSpacing: "-0.02em",
  },
  statLabel: {
    fontSize: "0.82rem",
    color: "var(--gray-500)",
    fontWeight: 500,
    marginTop: "0.2rem",
  },

  /* Features */
  featuresSection: { padding: "5rem 0", background: "#fff" },
  sectionHeader: { textAlign: "center", marginBottom: "3rem" },
  sectionEyebrow: {
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "var(--primary)",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    marginBottom: "0.75rem",
  },
  sectionTitle: {
    fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)",
    fontWeight: 800,
    color: "var(--gray-900)",
    letterSpacing: "-0.02em",
    marginBottom: "0.75rem",
  },
  sectionSub: {
    fontSize: "1.05rem",
    color: "var(--gray-500)",
    maxWidth: 560,
    margin: "0 auto",
    lineHeight: 1.7,
  },
  featuresGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "1.5rem",
  },
  featureCard: { padding: "2rem" },
  featureIconWrap: {
    width: 56,
    height: 56,
    background: "var(--primary-lighter)",
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "1.25rem",
  },
  featureTitle: {
    fontSize: "1.05rem",
    fontWeight: 700,
    color: "var(--gray-800)",
    marginBottom: "0.5rem",
  },
  featureDesc: { fontSize: "0.92rem", color: "var(--gray-500)", lineHeight: 1.7 },

  /* How It Works */
  howSection: { padding: "5rem 0", background: "var(--gray-50)" },
  stepsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "2rem",
    position: "relative",
  },
  stepCard: {
    background: "#fff",
    borderRadius: 16,
    padding: "2rem",
    boxShadow: "var(--shadow-sm)",
    border: "1px solid var(--gray-100)",
    position: "relative",
  },
  stepNum: {
    fontSize: "3rem",
    fontWeight: 900,
    color: "var(--primary-light)",
    lineHeight: 1,
    marginBottom: "1rem",
    letterSpacing: "-0.04em",
    background: "linear-gradient(135deg, var(--primary-light), #bae6fd)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
  stepArrow: {
    position: "absolute",
    top: "50%",
    right: "-1.5rem",
    transform: "translateY(-50%)",
    zIndex: 1,
    display: "flex",
  },
  stepTitle: {
    fontSize: "1.1rem",
    fontWeight: 700,
    color: "var(--gray-800)",
    marginBottom: "0.5rem",
  },
  stepDesc: { fontSize: "0.92rem", color: "var(--gray-500)", lineHeight: 1.7 },

  /* Specializations */
  specSection: { padding: "5rem 0", background: "#fff" },
  specGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
    justifyContent: "center",
  },
  specPill: {
    padding: "0.65rem 1.4rem",
    borderRadius: "var(--radius-full)",
    border: "1.5px solid var(--gray-200)",
    background: "#fff",
    fontSize: "0.9rem",
    fontWeight: 500,
    color: "var(--gray-700)",
    cursor: "pointer",
    transition: "all var(--transition-base)",
    fontFamily: "var(--font-family)",
  },

  /* Testimonials */
  testimonialsSection: { padding: "5rem 0", background: "var(--gray-50)" },
  testimonialsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "1.5rem",
  },
  testimonialCard: { padding: "2rem" },
  testimonialStars: { display: "flex", gap: "0.2rem", marginBottom: "1rem" },
  testimonialText: {
    fontSize: "0.97rem",
    color: "var(--gray-600)",
    lineHeight: 1.75,
    marginBottom: "1.5rem",
    fontStyle: "italic",
  },
  testimonialAuthor: { display: "flex", alignItems: "center", gap: "0.85rem" },
  testimonialAvatar: {
    width: 44,
    height: 44,
    borderRadius: "50%",
    background: "linear-gradient(135deg, var(--primary-light), #bae6fd)",
    color: "var(--primary-dark)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: "0.95rem",
    flexShrink: 0,
  },
  testimonialName: { fontSize: "0.95rem", fontWeight: 700, color: "var(--gray-800)" },
  testimonialRole: { fontSize: "0.82rem", color: "var(--gray-500)" },

  /* CTA */
  ctaSection: { padding: "5rem 0", background: "#fff" },
  ctaBox: {
    background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)",
    borderRadius: 24,
    padding: "4rem 3rem",
    textAlign: "center",
    position: "relative",
    overflow: "hidden",
  },
  ctaBlob1: {
    position: "absolute",
    top: -60,
    left: -60,
    width: 220,
    height: 220,
    background: "rgba(255,255,255,0.08)",
    borderRadius: "50%",
  },
  ctaBlob2: {
    position: "absolute",
    bottom: -80,
    right: -40,
    width: 260,
    height: 260,
    background: "rgba(255,255,255,0.06)",
    borderRadius: "50%",
  },
  ctaTitle: {
    fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)",
    fontWeight: 800,
    color: "#fff",
    marginBottom: "1rem",
    position: "relative",
    zIndex: 1,
  },
  ctaSub: {
    fontSize: "1.05rem",
    color: "rgba(255,255,255,0.85)",
    marginBottom: "2rem",
    position: "relative",
    zIndex: 1,
  },
  ctaBtns: {
    display: "flex",
    gap: "1rem",
    justifyContent: "center",
    flexWrap: "wrap",
    position: "relative",
    zIndex: 1,
  },
  ctaBtn: {
    background: "#fff",
    color: "var(--primary)",
    fontWeight: 700,
    boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
  },

  /* Footer */
  footer: { background: "var(--gray-900)", padding: "4rem 1.5rem 2rem" },
  footerTop: {
    maxWidth: 1140,
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "1fr auto",
    gap: "3rem",
    paddingBottom: "2.5rem",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    marginBottom: "1.5rem",
  },
  footerBrand: { maxWidth: 340 },
  footerLogo: { display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" },
  footerLogoText: {
    fontSize: "1.3rem",
    fontWeight: 800,
    color: "#fff",
    letterSpacing: "-0.02em",
  },
  footerTagline: {
    fontSize: "0.9rem",
    color: "rgba(255,255,255,0.5)",
    lineHeight: 1.7,
  },
  footerLinks: { display: "flex", gap: "4rem" },
  footerCol: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  footerColTitle: {
    fontSize: "0.8rem",
    fontWeight: 700,
    color: "rgba(255,255,255,0.6)",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    marginBottom: "0.25rem",
  },
  footerLink: {
    background: "none",
    border: "none",
    color: "rgba(255,255,255,0.5)",
    fontSize: "0.9rem",
    cursor: "pointer",
    textAlign: "left",
    padding: 0,
    fontFamily: "var(--font-family)",
    transition: "color var(--transition-base)",
  },
  footerLinkPlain: {
    color: "rgba(255,255,255,0.5)",
    fontSize: "0.9rem",
  },
  footerBottom: {
    maxWidth: 1140,
    margin: "0 auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "1rem",
    fontSize: "0.82rem",
    color: "rgba(255,255,255,0.35)",
  },
};

export default LandingPage;
