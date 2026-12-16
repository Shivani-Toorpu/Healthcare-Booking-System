import API from "../../api/axios";
import type { Doctor } from "../../types";
import { Page, useAction, useData } from "../../components/shared";
export default function ManageDoctors() {
  const doctors = useData<Doctor[]>("/admin/doctors");
  const action = useAction();
  const decide = (
    id: string,
    choice: "approve" | "reject",
    specialization: string,
  ) =>
    action.run(async () => {
      await API.put("/admin/doctors/" + id + "/" + choice, { specialization });
      doctors.reload();
    }, "Review saved");
  return (
    <Page
      title="Doctor approvals"
      error={doctors.error || action.error}
      success={action.success}
    >
      <p>Doctors appear here after completing their profile.</p>
      {doctors.loading && <p role="status">Loading doctors…</p>}
      {doctors.data?.length === 0 && <p>No profiles to review.</p>}
      {doctors.data?.map(({ user: u, ...d }) => (
        <article className="card item" key={u._id}>
          <div>
            <strong>
              {u.name} · {d.specialization}
            </strong>
            <p>
              {u.email} · {d.experience} years · ₹{d.fees}
            </p>
            <p>
              {d.address} · {d.phone}
            </p>
          </div>
          <div className="actions">
            <strong>
              {u.isApproved ? "Approved" : u.rejected ? "Rejected" : "Pending"}
            </strong>
            {!u.isApproved && (
              <button
                disabled={action.busy}
                className="btn btn-success btn-sm"
                onClick={() => decide(u._id, "approve", d.specialization)}
              >
                Approve
              </button>
            )}
            {!u.rejected && (
              <button
                disabled={action.busy}
                className="btn btn-danger btn-sm"
                onClick={() => decide(u._id, "reject", d.specialization)}
              >
                {u.isApproved ? "Revoke" : "Reject"}
              </button>
            )}
          </div>
        </article>
      ))}
    </Page>
  );
}
