import Link from "next/link";
export default function NotFound() {
  return (
    <main
      id="main-content"
      className="container section"
      style={{
        minHeight: "80svh",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "center",
      }}
    >
      <p className="eyebrow">A little off frame · 404</p>
      <h1>
        This story
        <br />
        isn’t here.
      </h1>
      <p className="muted">The page may have moved, or is still waiting to be written.</p>
      <Link className="btn" href="/">
        Back to the beginning
      </Link>
    </main>
  );
}
