import { Suspense } from "react";
import { AuthForm } from "@/components/forms/auth-form";
import { getSettings } from "@/features/settings/queries";
export async function AuthLayout({ mode }: { mode: "login" | "forgot" | "reset" }) {
  const settings = await getSettings();
  return (
    <main id="main-content" className="login-page">
      <div className="login-story">
        <div className="brand">{settings.studioName}</div>
        <div>
          <p className="eyebrow">Behind the stories</p>
          <h2>
            A little order.
            <br />
            More room
            <br />
            to create.
          </h2>
          <p style={{ color: "#c4cdbb" }}>
            Your work, your words, your world.
            <br />
            Welcome to your studio workspace.
          </p>
        </div>
        <p className="eyebrow">Photography & film · Studio CMS</p>
      </div>
      <div className="login-main">
        <Suspense fallback={<p>Preparing your workspace…</p>}>
          <AuthForm mode={mode} />
        </Suspense>
      </div>
    </main>
  );
}
