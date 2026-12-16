import API from "../../api/axios";
import type { Account } from "../../types";
import { Page, useAction, useData } from "../../components/shared";
export default function ManageUsers() {
  const users = useData<Account[]>("/admin/users");
  const action = useAction();
  return (
    <Page
      title="Account access"
      error={users.error || action.error}
      success={action.success}
    >
      <p>
        Suspension ends access and hides doctors from search. Existing
        appointments are retained.
      </p>
      {users.loading && <p role="status">Loading users…</p>}
      {users.data?.length === 0 && <p>No registrations yet.</p>}
      {users.data?.map((u) => (
        <article className="card item" key={u._id}>
          <div>
            <strong>
              {u.name} · {u.role}
            </strong>
            <p>
              {u.email} · {u.suspended ? "Suspended" : "Active"}
            </p>
          </div>
          <button
            className="btn btn-outline btn-sm"
            disabled={action.busy}
            onClick={() => {
              if (
                !u.suspended &&
                !window.confirm(
                  "Suspend access for " +
                    u.name +
                    "? Existing appointments will remain.",
                )
              )
                return;
              action.run(async () => {
                await API.put("/admin/users/" + u._id + "/access", {
                  suspended: !u.suspended,
                });
                users.reload();
              }, "Account access updated");
            }}
          >
            {u.suspended ? "Reactivate" : "Suspend"}
          </button>
        </article>
      ))}
    </Page>
  );
}
