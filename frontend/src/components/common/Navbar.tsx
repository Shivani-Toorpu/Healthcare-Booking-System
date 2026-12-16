import { useEffect, useRef, useState } from "react";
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

  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 901px)");
    const close = () => setOpen(false);
    wide.addEventListener("change", close);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      wide.removeEventListener("change", close);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [open]);

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path: string) => location.pathname === path;

  const navBtn = (path: string, label: string, Icon: typeof HomeIcon) => (
    <button
      key={path}
      aria-current={isActive(path) ? "page" : undefined}
      onClick={() => go(path)}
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
    <nav
      className="navbar"
      ref={nav}
      aria-label="Main"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="navbar-inner">
        <button
          className="navbar-brand"
          onClick={() => go(user ? `/${user.role}/dashboard` : "/")}
          style={{ background: "none", border: "none", cursor: "pointer" }}
        >
          <CrossPlusIcon size={22} color="var(--primary)" />
          Health<span>Book</span>
        </button>

        {user && (
          <button
            className="nav-toggle"
            ref={toggle}
            aria-expanded={open}
            aria-controls="portal-links"
            onClick={() => setOpen(!open)}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path
                d={open ? "M4 4L16 16M4 16L16 4" : "M2 4H18M2 10H18M2 16H18"}
              />
            </svg>
            {open ? "Close" : "Menu"}
          </button>
        )}
        <div id="portal-links" className="navbar-links">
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
