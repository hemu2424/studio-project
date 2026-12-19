"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateEnquiry } from "@/features/enquiries/actions";
import { useToast } from "@/components/ui/feedback";
export function EnquiryEditor({ id, initialStatus }: { id: string; initialStatus: string }) {
  const [status, setStatus] = useState(initialStatus),
    [note, setNote] = useState(""),
    [pending, start] = useTransition(),
    router = useRouter(),
    toast = useToast();
  return (
    <form
      className="panel stack"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await updateEnquiry(id, status, note);
          toast(r.ok ? "Enquiry updated." : r.error, !r.ok);
          if (r.ok) {
            setNote("");
            router.refresh();
          }
        });
      }}
    >
      <h2>Manage enquiry</h2>
      <div className="field">
        <label htmlFor="enquiry-status">Status</label>
        <select id="enquiry-status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="NEW">New</option>
          <option value="CONTACTED">Contacted</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="enquiry-note">Internal note</label>
        <textarea
          id="enquiry-note"
          maxLength={5000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add a follow-up, a detail, or a next step…"
        />
        <small>Only your studio team can see these notes.</small>
      </div>
      <button className="btn" disabled={pending}>
        {pending ? "Saving…" : "Save update"}
      </button>
    </form>
  );
}
