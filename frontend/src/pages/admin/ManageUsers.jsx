import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Navbar from "../../components/common/Navbar";
import { UsersIcon, TrashIcon } from "../../components/common/Icons";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await API.get("/admin/users");
        setUsers(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    try {
      await API.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      alert("Failed to delete user.");
    }
  };

  const roleBadge = {
    patient: "badge-primary",
    doctor: "badge-purple",
    admin: "badge-pending",
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content-md">
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--gray-900)", letterSpacing: "-0.02em", marginBottom: "0.4rem" }}>
          Manage Users
        </h1>
        <p style={{ color: "var(--gray-500)", marginBottom: "2rem" }}>View and manage all registered users on the platform</p>

        {/* Search */}
        <div style={{ position: "relative", maxWidth: 400, marginBottom: "1.5rem" }}>
          <div style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--gray-400)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
          </div>
          <input
            type="text"
            id="user-search"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: "2.75rem" }}
          />
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3, margin: "0 auto" }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <UsersIcon size={48} color="var(--gray-200)" />
            <p style={{ marginTop: "1rem", color: "var(--gray-500)" }}>No users found.</p>
          </div>
        ) : (
          <>
            <p style={{ fontSize: "0.85rem", color: "var(--gray-400)", marginBottom: "1rem" }}>
              {filtered.length} user{filtered.length !== 1 ? "s" : ""} found
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {filtered.map((u) => (
                <div
                  key={u._id}
                  className="card"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", padding: "1.1rem 1.5rem" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div className="avatar">{u.name?.charAt(0).toUpperCase()}</div>
                    <div>
                      <h2 style={{ fontSize: "0.97rem", fontWeight: 700, color: "var(--gray-800)" }}>{u.name}</h2>
                      <p style={{ fontSize: "0.82rem", color: "var(--gray-500)", marginTop: "0.1rem" }}>{u.email}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", flexShrink: 0 }}>
                    <span className={`badge ${roleBadge[u.role] || "badge-primary"}`}>{u.role}</span>
                    {u.role !== "admin" && (
                      <button
                        id={`delete-user-${u._id}`}
                        onClick={() => handleDelete(u._id)}
                        className="btn btn-danger btn-sm"
                        style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}
                      >
                        <TrashIcon size={13} />
                        Delete
                      </button>
                    )}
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

export default ManageUsers;