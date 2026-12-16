import Link from "next/link";

export const metadata = {
  title: "Page Not Found",
};

export default function NotFound() {
  return (
    <main className="not-found-page" aria-labelledby="not-found-title">
      <p className="not-found-code">404</p>
      <h1 id="not-found-title">Page not found</h1>
      <p>The page you are looking for does not exist or may have moved.</p>
      <Link className="btn" href="/">
        Return home
      </Link>
    </main>
  );
}
