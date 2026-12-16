import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  CrossPlusIcon,
  ArrowRightIcon,
  CalendarIcon,
  SearchIcon,
  CheckIcon,
} from "../components/common/Icons";
import "./landing.css";

const specializations = [
  "Cardiology",
  "Dermatology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Oncology",
  "Psychiatry",
  "Ophthalmology",
  "Gynecology",
  "Gastroenterology",
  "ENT",
  "Urology",
];
const steps = [
  {
    Icon: SearchIcon,
    title: "Choose a doctor",
    text: "Search by name or specialty and compare consultation fees, experience and clinic locations.",
  },
  {
    Icon: CalendarIcon,
    title: "Request a time",
    text: "Pick an available slot in India Standard Time. We'll hold your time while the doctor reviews your request.",
  },
  {
    Icon: CheckIcon,
    title: "Track your visit",
    text: "Check confirmation in My Appointments. Change the time or cancel before your visit starts.",
  },
];
export default function LandingPage() {
  const { user } = useAuth();
  const dashboard = user ? "/" + user.role + "/dashboard" : "/login";
  const patient = !user || user.role === "patient";
  const directory = user ? "/patient/doctors" : "/login";
  return (
    <div className="home">
      <header>
        <nav className="container" aria-label="Main">
          <Link to="/" className="home-brand">
            <CrossPlusIcon size={24} />
            <span>
              Health<b>Book</b>
            </span>
          </Link>
          <div className="home-links">
            <a href="#specialties">Specialties</a>
            <a href="#how">How it works</a>
            {user ? (
              <Link className="btn btn-primary" to={dashboard}>
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login">Sign in</Link>
                <Link className="btn btn-primary" to="/register">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>
      <main>
        <section className="home-hero">
          <div className="container">
            <div>
              <div className="home-label">
                <CalendarIcon size={18} /> Online appointments
              </div>
              <h1>
                Find a doctor.
                <br />
                <span>Choose a time.</span>
              </h1>
              <p>
                Compare consultation fees, check available times and manage your
                appointments in one place.
              </p>
              <div className="home-actions">
                <Link
                  className="btn btn-primary btn-lg"
                  to={patient ? directory : dashboard}
                >
                  {patient ? "Find a doctor" : "My dashboard"}{" "}
                  <ArrowRightIcon size={18} />
                </Link>
                <a href="#how">How it works</a>
              </div>
            </div>
            <img src="/hero.png" alt="" fetchPriority="high" />
          </div>
        </section>
        <section className="container home-section" id="specialties">
          <h2>Browse by specialty</h2>
          <p>
            {!user
              ? "Choose a specialty, then sign in or create a patient account to see matching doctors."
              : "Appointments depend on doctor availability."}
          </p>
          <div className="specialty-list">
            {specializations.map((name) =>
              patient ? (
                <Link
                  key={name}
                  to={directory + "?specialty=" + encodeURIComponent(name)}
                >
                  {name}
                  <ArrowRightIcon size={15} />
                </Link>
              ) : (
                <span key={name}>{name}</span>
              ),
            )}
          </div>
        </section>
        <section id="how" className="home-how">
          <div className="container home-section">
            <h2>How it works</h2>
            <ol>
              {steps.map(({ Icon, title, text }) => (
                <li key={title}>
                  <Icon size={26} />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <footer className="container">
        <strong>HealthBook</strong>
        <span>Portfolio project · Please use fictional details.</span>
      </footer>
    </div>
  );
}
