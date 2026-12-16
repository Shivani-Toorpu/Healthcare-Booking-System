import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  CrossPlusIcon,
  LogOutIcon,
  HomeIcon,
  CalendarIcon,
  UsersIcon,
  ClipboardIcon,
  SearchIcon,
  StethoscopeIcon,
  ActivityIcon,
} from "./Icons";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path: string) => location.pathname === path;

  const navBtn = (path: string, label: string, Icon: typeof HomeIcon) => (
    <button
      key={path}
      onClick={() => navigate(path)}
      className={`nav-link${isActive(path) ? " active" : ""}`}
    >
      {Icon && <Icon size={16} />}
      {label}
    </button>
  );

  const patientLinks = () => (
    <>
      {navBtn("/patient/dashboard", "Dashboard", HomeIcon)}
      {navBtn("/patient/doctors", "Find Doctors", SearchIcon)}
      {navBtn("/patient/appointments", "My Appointments", CalendarIcon)}
    </>
  );

  const doctorLinks = () => (
    <>
      {navBtn("/doctor/dashboard", "Dashboard", HomeIcon)}
      {navBtn("/doctor/appointments", "Appointments", ClipboardIcon)}
      {navBtn("/doctor/slots", "Manage Slots", CalendarIcon)}
      {navBtn("/doctor/profile", "Profile", StethoscopeIcon)}
    </>
  );

  const adminLinks = () => (
    <>
      {navBtn("/admin/dashboard", "Dashboard", HomeIcon)}
      {navBtn("/admin/doctors", "Doctors", StethoscopeIcon)}
      {navBtn("/admin/users", "Users", UsersIcon)}
      {navBtn("/admin/appointments", "Appointments", ActivityIcon)}
    </>
  );

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <button
          className="navbar-brand"
          onClick={() => navigate(user ? `/${user.role}/dashboard` : "/")}
          style={{ background: "none", border: "none", cursor: "pointer" }}
        >
          <CrossPlusIcon size={22} color="var(--primary)" />
          Health<span>Book</span>
        </button>

        <div className="navbar-links">
          {user?.role === "patient" && patientLinks()}
          {user?.role === "doctor" && doctorLinks()}
          {user?.role === "admin" && adminLinks()}

          {user && (
            <button className="nav-btn-logout" onClick={handleLogout}>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.35rem",
                }}
              >
                <LogOutIcon size={14} />
                Logout
              </span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
