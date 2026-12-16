"use client";
import useTable from "../lib/useTable";
function Events() {
  const { rows, loading, error } = useTable("events");
  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Events</h1>
        </div>
      </section>

      <main className="page">
        <section className="section">
          <div className="container">
            <h2>Upcoming &amp; Annual Events</h2>
            {error && (
              <p className="note fail" role="alert">
                Could not load events: {error}
              </p>
            )}
            <div className="grid-2">
              {loading && <div className="skeleton sk-card" />}
              {!loading && !rows.length && (
                <div className="card">
                  <h3>No events have been added yet!</h3>
                  <p>Check back soon.</p>
                </div>
              )}
              {rows.map((r) => (
                <div className="card" key={r.id}>
                  <h3>{r.title}</h3>
                  <p className="date">{r.date_text}</p>
                  <p>{r.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
export default Events;
