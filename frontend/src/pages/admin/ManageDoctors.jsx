import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Navbar from "../../components/common/Navbar";
import { StethoscopeIcon, CheckIcon, XIcon, BriefcaseIcon } from "../../components/common/Icons";

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const { data } = await API.get("/admin/doctors");
        setDoctors(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const handleApprove = async (userId) => {
    try {
      await API.put(`/admin/doctors/${userId}/approve`);
      setDoctors((prev) =>
        prev.map((d) =>
          d.user._id === userId ? { ...d, user: { ...d.user, isApproved: true } } : d
        )
      );
    } catch (err) {
      alert("Failed to approve doctor.");
    }
  };

  const handleReject = async (userId) => {
    try {
      await API.put(`/admin/doctors/${userId}/reject`);
      setDoctors((prev) =>
        prev.map((d) =>
          d.user._id === userId ? { ...d, user: { ...d.user, isApproved: false } } : d
        )
      );
    } catch (err) {
      alert("Failed to revoke doctor.");
    }
  };

  const approved = doctors.filter(d => d.user?.isApproved);
  const pending = doctors.filter(d => !d.user?.isApproved);

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content-md">
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--gray-900)", letterSpacing: "-0.02em", marginBottom: "0.4rem" }}>
          Manage Doctors
        </h1>
        <p style={{ color: "var(--gray-500)", marginBottom: "2rem" }}>Approve or revoke doctors on the platform</p>

        {/* Stats */}
        {!loading && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
            {[
              { label: "Total Doctors", value: doctors.length, color: "var(--primary)" },
              { label: "Approved", value: approved.length, color: "var(--success)" },
              { label: "Pending Review", value: pending.length, color: "var(--warning)" },
            ].map((stat) => (
              <div key={stat.label} className="card" style={{ padding: "1.25rem", textAlign: "center" }}>
                <div style={{ fontSize: "1.75rem", fontWeight: 800, color: stat.color }}>{stat.value}</div>
                <div style={{ fontSize: "0.82rem", color: "var(--gray-500)", marginTop: "0.2rem" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3, margin: "0 auto" }} />
          </div>
        ) : doctors.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <StethoscopeIcon size={48} color="var(--gray-200)" />
            <p style={{ marginTop: "1rem", color: "var(--gray-500)" }}>No doctors registered yet.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {doctors.map((doc) => (
              <div
                key={doc._id}
                className="card"
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", padding: "1.25rem 1.5rem", flexWrap: "wrap", borderLeft: `4px solid ${doc.user?.isApproved ? "var(--success)" : "var(--warning)"}` }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div className="avatar avatar-lg">{doc.user?.name?.charAt(0).toUpperCase()}</div>
                  <div>
                    <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--gray-800)", marginBottom: "0.2rem" }}>{doc.user?.name}</h2>
                    <p style={{ fontSize: "0.82rem", color: "var(--gray-500)", marginBottom: "0.3rem" }}>{doc.user?.email}</p>
                    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "0.8rem", color: "var(--primary)", fontWeight: 600 }}>{doc.specialization}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.8rem", color: "var(--gray-400)" }}>
                        <BriefcaseIcon size={12} /> {doc.experience} yrs
                      </span>
                      <span style={{ fontSize: "0.8rem", color: "var(--gray-400)" }}>₹{doc.fees}</span>
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexShrink: 0 }}>
                  <span className={`badge ${doc.user?.isApproved ? "badge-confirmed" : "badge-pending"}`}>
                    {doc.user?.isApproved ? "Approved" : "Pending"}
                  </span>
                  {!doc.user?.isApproved ? (
                    <button
                      id={`approve-btn-${doc.user?._id}`}
                      onClick={() => handleApprove(doc.user._id)}
                      className="btn btn-success btn-sm"
                    >
                      <CheckIcon size={13} />
                      Approve
                    </button>
                  ) : (
                    <button
                      id={`revoke-btn-${doc.user?._id}`}
                      onClick={() => handleReject(doc.user._id)}
                      className="btn btn-danger btn-sm"
                    >
                      <XIcon size={13} />
                      Revoke
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageDoctors;