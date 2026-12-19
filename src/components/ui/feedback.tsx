"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

const ToastContext = createContext<(message: string, error?: boolean) => void>(() => {});
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ message: string; error: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((message: string, error = false) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ message, error });
    timer.current = setTimeout(() => setToast(null), 6500);
  }, []);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  return (
    <ToastContext value={show}>
      {children}
      <div role="status" aria-live="polite">
        {toast && (
          <div className={`toast ${toast.error ? "toast-error" : ""}`}>
            {toast.message}
            <button
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
              style={{ marginLeft: 15, background: "transparent", border: 0, color: "inherit" }}
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </ToastContext>
  );
}
export function useToast() {
  return useContext(ToastContext);
}
export function ConfirmDialog({
  title,
  description,
  onConfirm,
  onClose,
  pending,
}: {
  title: string;
  description: string;
  onConfirm: () => void;
  onClose: () => void;
  pending: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const focusTarget =
      ref.current?.querySelector<HTMLButtonElement>("button:not(:disabled)") ?? ref.current;
    focusTarget?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pending) onClose();
      if (event.key === "Tab") {
        const buttons = ref.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
        if (!buttons?.length) {
          event.preventDefault();
          return;
        }
        const first = buttons[0],
          last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("keydown", keydown);
      previous?.focus();
    };
  }, [onClose, pending]);
  return (
    <div className="dialog-backdrop">
      <div
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-description"
        ref={ref}
        tabIndex={-1}
      >
        <h2 id="confirm-title">{title}</h2>
        <p id="confirm-description">{description}</p>
        <div className="row">
          <button className="btn btn-outline" disabled={pending} onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-danger" disabled={pending} onClick={onConfirm}>
            {pending ? "Deleting…" : "Delete permanently"}
          </button>
        </div>
      </div>
    </div>
  );
}
