"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Aperture } from "lucide-react";
import { authClient } from "@/lib/auth-client";
export function AuthForm({ mode }: { mode: "login" | "forgot" | "reset" }) {
  const router = useRouter(),
    search = useSearchParams();
  const [error, setError] = useState(""),
    [success, setSuccess] = useState(false),
    [pending, setPending] = useState(false),
    [visible, setVisible] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      if (mode === "login") {
        const response = await authClient.signIn.email({
          email: String(data.get("email")),
          password: String(data.get("password")),
        });
        if (response.error) {
          setError("We couldn't sign you in. Check your details or try again later.");
          return;
        }
        router.push("/admin");
        router.refresh();
      } else if (mode === "forgot") {
        await authClient.requestPasswordReset({
          email: String(data.get("email")),
          redirectTo: `${window.location.origin}/admin/reset-password`,
        });
        setSuccess(true);
      } else {
        const password = String(data.get("password"));
        if (password !== String(data.get("confirm"))) {
          setError("Your passwords do not match.");
          return;
        }
        const token = search.get("token");
        if (!token) {
          setError("This link is invalid. Request a new password link.");
          return;
        }
        const response = await authClient.resetPassword({ newPassword: password, token });
        if (response.error) {
          setError("This link has expired or is invalid. Request a new one.");
          return;
        }
        setSuccess(true);
      }
    } catch {
      setError("The server could not be reached. Please try again.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="login-card">
      <Aperture size={32} style={{ marginBottom: 32 }} />
      <h1>
        {mode === "login"
          ? "Welcome back."
          : mode === "forgot"
            ? "A fresh start."
            : "Make it yours."}
      </h1>
      <p className="login-subtext">
        {mode === "login"
          ? "Sign in to your studio workspace."
          : mode === "forgot"
            ? "Enter your admin email to request a secure password link."
            : "Choose a strong password for your studio account."}
      </p>
      {success ? (
        <>
          <div role="status" className="notice notice-success">
            {mode === "forgot"
              ? "If this address belongs to an admin account, a password link will arrive shortly. Check your spam folder too."
              : "Your password has been saved. You can now sign in."}
          </div>
          <Link href="/admin/login" className="btn">
            Return to sign in
          </Link>
        </>
      ) : (
        <form onSubmit={submit}>
          {mode !== "reset" && (
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
                maxLength={254}
              />
            </div>
          )}
          {mode !== "forgot" && (
            <div className="field">
              <label htmlFor="password">{mode === "reset" ? "New password" : "Password"}</label>
              <div style={{ position: "relative" }}>
                <input
                  style={{ paddingRight: 50 }}
                  id="password"
                  name="password"
                  type={visible ? "text" : "password"}
                  minLength={8}
                  maxLength={128}
                  autoComplete={mode === "reset" ? "new-password" : "current-password"}
                  required
                />
                <button
                  type="button"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => setVisible(!visible)}
                  style={{
                    position: "absolute",
                    right: 12,
                    top: 14,
                    border: 0,
                    background: "transparent",
                  }}
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {mode === "reset" && <small>At least 8 characters. Use a unique password.</small>}
            </div>
          )}
          {mode === "reset" && (
            <div className="field">
              <label htmlFor="confirm">Confirm password</label>
              <input
                id="confirm"
                name="confirm"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
              />
            </div>
          )}
          {error && (
            <p role="alert" className="notice notice-error">
              {error}
            </p>
          )}
          <button disabled={pending} className="btn">
            {pending
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : mode === "forgot"
                  ? "Send password link"
                  : "Save password"}
          </button>
        </form>
      )}
      <div className="row between" style={{ marginTop: 24, fontSize: ".8rem" }}>
        <Link className="text-link" href="/">
          Back to website
        </Link>
        <Link
          className="text-link"
          href={mode === "login" ? "/admin/forgot-password" : "/admin/login"}
        >
          {mode === "login" ? "Forgot password?" : "Sign in"}
        </Link>
      </div>
    </div>
  );
}
