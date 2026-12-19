export default function Loading() {
  return (
    <div className="container section" role="status" aria-live="polite">
      <p className="eyebrow">Preparing your view…</p>
      <div className="skeleton" style={{ width: "65%", height: 60, marginBottom: 35 }} />
      <div className="skeleton" style={{ width: "100%", height: 350 }} />
      <span className="sr-only">Loading content</span>
    </div>
  );
}
