"use client";
import Link from "next/link";
import useTable from "../lib/useTable";
function Testimonies() {
  const { rows, loading, error } = useTable("testimonies");
  const shown = rows.filter((r) => r.approved);
  return (
    <section className="testimonies">
      <div className="container">
        <h2>Share Your Testimony!</h2>
        {error && (
          <p className="note fail" role="alert">
            Could not load testimonies: {error}
          </p>
        )}
        <div className="grid-2">
          {loading && <div className="skeleton sk-card" />}
          {shown.map((r) => (
            <div className="card" key={r.id}>
              <p>“{r.body}”</p>
              <br />
              <h3>{r.name || "A member"}</h3>
            </div>
          ))}
          <div className="card">
            <h3>
              {shown.length
                ? "Your story matters too"
                : "No testimonies have been added yet!"}
            </h3>
            <p>
              <br />
              We would love to hear what God has been up to in your life. Also
              know that the more we share what God has done in our lives, the
              more He blesses us.
              <br />
              Share your testimony today to inspire someone!
            </p>
            <br />
            <Link href="/reachout" className="btn btn-sm">
              Share Yours!
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
export default Testimonies;
