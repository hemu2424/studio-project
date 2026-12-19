"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { revokeOwnSession } from "@/features/auth/actions";
import { useToast } from "@/components/ui/feedback";
import { formatDate } from "@/lib/utils";
export function SessionManager({
  sessions,
  currentId,
}: {
  sessions: { id: string; userAgent: string | null; createdAt: string; expiresAt: string }[];
  currentId: string;
}) {
  const [pending, start] = useTransition(),
    toast = useToast(),
    router = useRouter();
  return (
    <div className="panel">
      <h2>Your active sessions</h2>
      <p className="muted">
        End a session on a device you no longer use. Resetting your password ends all existing
        sessions.
      </p>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Device</th>
              <th>Started</th>
              <th>Expires</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.id}>
                <td style={{ whiteSpace: "normal", maxWidth: 350 }}>
                  {s.userAgent || "Unknown browser"}
                  {s.id === currentId && (
                    <div>
                      <span className="badge">This session</span>
                    </div>
                  )}
                </td>
                <td>{formatDate(s.createdAt)}</td>
                <td>{formatDate(s.expiresAt)}</td>
                <td>
                  <button
                    className="btn btn-small btn-outline"
                    disabled={pending}
                    onClick={() =>
                      start(async () => {
                        const result = await revokeOwnSession(s.id);
                        toast(result.ok ? "Session ended." : result.error, !result.ok);
                        if (result.ok) {
                          if (s.id === currentId) router.push("/admin/login");
                          router.refresh();
                        }
                      })
                    }
                  >
                    End session
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
