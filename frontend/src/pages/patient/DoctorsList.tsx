import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API, { message } from "../../api/axios";
import Navbar from "../../components/common/Navbar";
import {
  SearchIcon,
  StethoscopeIcon,
  BriefcaseIcon,
  ArrowRightIcon,
} from "../../components/common/Icons";

const DoctorsList = () => {
  const [doctors, setDoctors] = useState<import("../../types").Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, update] = useSearchParams();
  const search = query.get("specialty") || "";
  const setSearch = (value: string) =>
    update(value ? { specialty: value } : {}, { replace: true });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const { data } = await API.get("/doctors");
        setDoctors(data);
      } catch (err) {
        setError(message(err));
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const filtered = doctors.filter(
    (d) =>
      d.specialization.toLowerCase().includes(search.toLowerCase()) ||
      d.user?.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        {error && (
          <div role="alert" className="alert alert-error">
            {error}
          </div>
        )}
        <div style={{ marginBottom: "2rem" }}>
          <h1
            style={{
              fontSize: "1.75rem",
              fontWeight: 800,
              color: "var(--gray-900)",
              letterSpacing: "-0.02em",
              marginBottom: "0.4rem",
            }}
          >
            Find a Doctor
          </h1>
          <p style={{ color: "var(--gray-500)", fontSize: "0.97rem" }}>
            Browse approved doctor profiles and book your appointment
          </p>
        </div>

        {/* Search */}
        <div
          style={{ position: "relative", maxWidth: 520, marginBottom: "2rem" }}
        >
          <div
            style={{
              position: "absolute",
              left: "1rem",
              top: "50%",
              transform: "translateY(-50%)",
              pointerEvents: "none",
            }}
          >
            <SearchIcon size={18} color="var(--gray-400)" />
          </div>
          <input
            id="doctor-search"
            type="text"
            aria-label="Search by name or specialization"
            placeholder="Search by name or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: "2.75rem" }}
          />
        </div>

        {/* Results */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <div
              className="spinner"
              style={{
                width: 36,
                height: 36,
                borderWidth: 3,
                margin: "0 auto",
              }}
            />
            <p style={{ marginTop: "1rem", color: "var(--gray-400)" }}>
              Loading doctors...
            </p>
          </div>
        ) : error ? null : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <StethoscopeIcon size={48} color="var(--gray-200)" />
            <p
              style={{
                marginTop: "1rem",
                color: "var(--gray-500)",
                fontSize: "1rem",
              }}
            >
              {search
                ? `No doctors match "${search}"`
                : "No doctors available right now."}
            </p>
          </div>
        ) : (
          <>
            <p
              style={{
                fontSize: "0.85rem",
                color: "var(--gray-400)",
                marginBottom: "1.25rem",
              }}
            >
              {filtered.length} doctor{filtered.length !== 1 ? "s" : ""} found
            </p>
            <div className="grid-3">
              {filtered.map((doc) => (
                <div
                  key={doc._id}
                  className="card card-hover"
                  style={{ overflow: "hidden" }}
                >
                  {/* Card top accent */}
                  <div
                    style={{
                      height: 5,
                      background:
                        "linear-gradient(90deg, var(--primary), var(--accent))",
                    }}
                  />
                  <div style={{ padding: "1.5rem" }}>
                    {/* Avatar + name */}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textAlign: "center",
                        marginBottom: "1.25rem",
                      }}
                    >
                      <div
                        className="avatar avatar-xl"
                        style={{ marginBottom: "0.85rem" }}
                      >
                        {doc.user?.name?.charAt(0).toUpperCase()}
                      </div>
                      <h2
                        style={{
                          fontSize: "1rem",
                          fontWeight: 700,
                          color: "var(--gray-800)",
                          marginBottom: "0.3rem",
                        }}
                      >
                        {doc.user?.name}
                      </h2>
                      <span
                        className="badge badge-primary"
                        style={{ fontSize: "0.78rem" }}
                      >
                        {doc.specialization}
                      </span>
                    </div>

                    {/* Info row */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: "1.5rem",
                        marginBottom: "1.25rem",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.4rem",
                          fontSize: "0.82rem",
                          color: "var(--gray-500)",
                        }}
                      >
                        <BriefcaseIcon size={14} color="var(--gray-400)" />
                        {doc.experience} yrs
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.4rem",
                          fontSize: "0.82rem",
                          color: "var(--gray-500)",
                        }}
                      >
                        <span
                          style={{ fontWeight: 600, color: "var(--gray-700)" }}
                        >
                          ₹{doc.fees}
                        </span>
                        <span style={{ color: "var(--gray-400)" }}>
                          / visit
                        </span>
                      </div>
                    </div>

                    <button
                      id={`book-btn-${doc._id}`}
                      className="btn btn-primary"
                      style={{
                        width: "100%",
                        padding: "0.7rem",
                        fontSize: "0.9rem",
                      }}
                      onClick={() => navigate(`/patient/book/${doc._id}`)}
                    >
                      Book Appointment
                      <ArrowRightIcon size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DoctorsList;
