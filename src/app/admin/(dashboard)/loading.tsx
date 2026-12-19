export default function DashboardLoading() {
  return (
    <div role="status">
      <div className="skeleton" style={{ width: 250, height: 40, marginBottom: 30 }} />
      <div className="stat-grid">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton" style={{ height: 135 }} />
        ))}
      </div>
      <div className="skeleton" style={{ height: 360 }} />
      <span className="sr-only">Loading workspace</span>
    </div>
  );
}
