"use client";
import { useMemo, useState } from "react";
import useTable from "../lib/useTable";
import { supabase } from "../lib/supabase";
import { ytId } from "../lib/youtube";

const CHIPS = [
  ["all", "All"],
  ["Sermon", "Sermons"],
  ["Worship", "Worship"],
  ["Song Ministration", "Song Ministration"],
];
// Shown only while developing without Supabase, so you can see how search works.
const SAMPLE = [
  {
    id: "s1",
    title: "Sample sermon",
    speaker: "Preacher name",
    category: "Sermon",
    preached_on: "2026-12-06",
  },
  {
    id: "s2",
    title: "Sample worship session",
    speaker: "Worship team",
    category: "Worship",
    preached_on: "2026-12-06",
  },
];

function Recordings() {
  const { rows, loading, error } = useTable("sermons", "preached_on");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const preview = !supabase && process.env.NODE_ENV === "development";
  const all = preview ? SAMPLE : rows;
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return all.filter(
      (r) =>
        (cat === "all" || r.category === cat) &&
        (!s || [r.title, r.speaker].some((v) => v?.toLowerCase().includes(s))),
    );
  }, [all, q, cat]);

  return (
    <section className="recordings">
      <div className="container">
        <h2>Sermons, Worship &amp; Songs</h2>
        {preview && (
          <p className="demo-tag">
            Preview only: sample items are shown because Supabase is not
            connected.
          </p>
        )}
        {error && (
          <p className="note fail" role="alert">
            Could not load recordings: {error}
          </p>
        )}
        <div className="tabs">
          {CHIPS.map(([v, l]) => (
            <button
              key={v}
              className={"tab" + (cat === v ? " on" : "")}
              onClick={() => setCat(v)}
            >
              {l}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search by title or preacher"
          aria-label="Search recordings"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ marginBottom: 24, maxWidth: 420 }}
        />
        <div className="grid-2">
          {loading && <div className="skeleton sk-card" />}
          {!loading && !all.length && (
            <div className="card">
              <h3>No recordings have been added yet!</h3>
              <p>
                Recorded sermons and worship sessions will be added here soon.
              </p>
            </div>
          )}
          {!loading && all.length > 0 && !shown.length && (
            <div className="card">
              <h3>No matches</h3>
              <p>Try a different word or choose All.</p>
            </div>
          )}
          {shown.map((r) => {
            const id = ytId(r.youtube_url);
            return (
              <div className="card" key={r.id}>
                <h3>{r.title}</h3>
                <p className="date">
                  {[r.category, r.speaker, r.preached_on]
                    .filter(Boolean)
                    .join(" – ")}
                </p>
                {id && (
                  <iframe
                    title={r.title}
                    loading="lazy"
                    allowFullScreen
                    src={`https://www.youtube-nocookie.com/embed/${id}`}
                    style={{ width: "100%", aspectRatio: "16/9", border: 0 }}
                  />
                )}
                {r.audio_url && (
                  <audio
                    controls
                    preload="none"
                    src={r.audio_url}
                    style={{ width: "100%", marginTop: id ? 12 : 0 }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export default Recordings;
