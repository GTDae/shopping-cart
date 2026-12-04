import { Link } from "react-router";

// Shown by the router for any address that matches no route.
export default function ErrorPage() {
  return (
    <main style={{ width: "min(100% - 2rem, 70rem)", margin: "0 auto", paddingBlock: "3rem" }}>
      <title>Page not found | Padstal</title>
      <h1>There is no such page.</h1>
      <p>The address may be mistyped, or the page may have moved.</p>
      <Link to="/" className="button">
        Back to the home page
      </Link>
    </main>
  );
}
