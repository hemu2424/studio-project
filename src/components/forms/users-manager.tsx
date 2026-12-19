"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  inviteAdmin,
  updateAdmin,
  revokeSessions,
  resendAdminLink,
} from "@/features/users/actions";
import { retryDeliveries, retryMediaDeletions } from "@/features/users/maintenance-actions";
import { useToast } from "@/components/ui/feedback";
import { formatDate } from "@/lib/utils";
type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  createdAt: string;
  sessions: number;
};
export function UsersManager({
  users,
  actorId,
  pendingEmails,
  pendingDeletions,
}: {
  users: UserRow[];
  actorId: string;
  pendingEmails: number;
  pendingDeletions: number;
}) {
  const router = useRouter(),
    toast = useToast(),
    [pending, start] = useTransition();
  async function finish(operation: Promise<{ ok: boolean; error?: string }>, message: string) {
    const r = await operation;
    toast(r.ok ? message : r.error || "Operation failed.", !r.ok);
    if (r.ok) router.refresh();
  }
  return (
    <>
      <div className="panel">
        <h2>Invite a teammate</h2>
        <p className="muted">They’ll receive an expiring email link to set their own password.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              data = new FormData(form);
            start(async () => {
              const r = await inviteAdmin(Object.fromEntries(data));
              toast(
                r.ok ? "Invitation requested. Check email delivery status below." : r.error,
                !r.ok,
              );
              if (r.ok) {
                form.reset();
                router.refresh();
              }
            });
          }}
        >
          <div className="form-grid">
            <div className="field">
              <label htmlFor="invite-name">Name</label>
              <input id="invite-name" name="name" required minLength={2} maxLength={120} />
            </div>
            <div className="field">
              <label htmlFor="invite-email">Email</label>
              <input id="invite-email" type="email" name="email" required />
            </div>
            <div className="field">
              <label htmlFor="invite-role">Role</label>
              <select name="role" id="invite-role">
                <option value="EDITOR">Editor</option>
                <option value="SUPER_ADMIN">Super admin</option>
              </select>
            </div>
            <div style={{ alignSelf: "end" }}>
              <button className="btn" disabled={pending}>
                Send invitation
              </button>
            </div>
          </div>
        </form>
      </div>
      <div className="panel">
        <div className="panel-heading">
          <h2>Your studio team</h2>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Administrator</th>
                <th>Role</th>
                <th>Access</th>
                <th>Sessions</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <UserRowEditor key={u.id} user={u} self={u.id === actorId} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="panel">
        <h2>Delivery & cleanup</h2>
        <p className="muted">
          {pendingEmails} pending email deliveries · {pendingDeletions} pending storage deletions
        </p>
        <div className="row">
          <button
            className="btn btn-outline"
            disabled={pending}
            onClick={() => start(() => finish(retryDeliveries(), "Pending emails processed."))}
          >
            Retry email deliveries
          </button>
          <button
            className="btn btn-outline"
            disabled={pending}
            onClick={() => start(() => finish(retryMediaDeletions(), "Storage cleanup processed."))}
          >
            Retry storage cleanup
          </button>
        </div>
        <p className="muted" style={{ fontSize: ".8rem", marginTop: 20 }}>
          Email retries process ten messages at a time, up to five attempts each. Password links can
          be requested again from the sign-in page.
        </p>
      </div>
    </>
  );
}
function UserRowEditor({ user: u, self }: { user: UserRow; self: boolean }) {
  const [role, setRole] = useState(u.role),
    [active, setActive] = useState(u.active),
    [pending, start] = useTransition(),
    router = useRouter(),
    toast = useToast();
  return (
    <tr>
      <td>
        {u.name}
        {self && " (you)"}
        <small className="muted" style={{ display: "block" }}>
          {u.email}
        </small>
      </td>
      <td>
        <select
          aria-label={`Role for ${u.name}`}
          className="input"
          style={{ fontSize: ".8rem", minHeight: 38 }}
          value={role}
          disabled={self || pending}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="SUPER_ADMIN">Super admin</option>
          <option value="EDITOR">Editor</option>
        </select>
      </td>
      <td>
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={active}
            disabled={self || pending}
            onChange={(e) => setActive(e.target.checked)}
          />
          Active
        </label>
      </td>
      <td>{u.sessions}</td>
      <td>{formatDate(u.createdAt)}</td>
      <td>
        <div className="row">
          {!self && (
            <button
              className="btn btn-small"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await updateAdmin(u.id, role, active);
                  toast(r.ok ? "Admin access updated." : r.error, !r.ok);
                  if (r.ok) router.refresh();
                })
              }
            >
              Save
            </button>
          )}
          <button
            className="btn btn-small btn-outline"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await revokeSessions(u.id);
                toast(r.ok ? "Sessions revoked." : r.error, !r.ok);
                if (r.ok) {
                  if (self) router.push("/admin/login");
                  router.refresh();
                }
              })
            }
          >
            Revoke sessions
          </button>
          {u.active && (
            <button
              className="btn btn-small btn-outline"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const result = await resendAdminLink(u.id);
                  toast(
                    result.ok ? "A fresh password link was requested." : result.error,
                    !result.ok,
                  );
                })
              }
            >
              Send password link
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
