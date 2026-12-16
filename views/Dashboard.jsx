"use client";
import { useState } from "react";
import { supabase } from "../lib/supabase";
import useTable from "../lib/useTable";
import { ytId } from "../lib/youtube";
import { useAuth } from "../components/AuthContext";

// Each tab is just a config: [column, label, input type]
const TABS = {
  Recordings: {
    table: "sermons",
    require: ["youtube_url", "audio_url"],
    fields: [
      ["category", "Type", ["Sermon", "Worship", "Song Ministration"]],
      ["title", "Title"],
      ["speaker", "Speaker or minister"],
      ["preached_on", "Date", "date"],
      ["youtube_url", "YouTube link (paste from the Share button)"],
      ["audio_url", "Audio file (optional if you add a YouTube link)", "file"],
    ],
    show: (r) => `[${r.category}] ${r.title} – ${r.speaker || ""}`,
  },
  Events: {
    table: "events",
    fields: [
      ["title", "Title"],
      ["date_text", "Date and time (e.g. 3rd – 7th August 2026)"],
      ["description", "Description", "textarea"],
    ],
    show: (r) => `${r.title} – ${r.date_text || ""}`,
  },
  Messages: {
    table: "messages",
    noAdd: true,
    fields: [],
    show: (r) => `[${r.kind}] ${r.name || "Anonymous"}: ${r.body}`,
  },
  Testimonies: {
    table: "testimonies",
    approve: true,
    defaults: { approved: true },
    fields: [
      ["name", "Name"],
      ["body", "Testimony", "textarea"],
    ],
    show: (r) =>
      `${r.approved ? "" : "[Waiting] "}${r.name || "Anonymous"}: ${r.body}`,
  },
};

function Manager({ cfg }) {
  const { rows, loading, error, reload } = useTable(cfg.table);
  const [form, setForm] = useState({});
  const [editId, setEditId] = useState(null);
  const [editRow, setEditRow] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setBusy(true);
    setErr("");
    if (
      cfg.require &&
      !cfg.require.some((k) => form[k] || (editId && editRow?.[k]))
    ) {
      setErr("Add a YouTube link, an audio file, or both.");
      setBusy(false);
      return;
    }
    if (form.youtube_url && !ytId(form.youtube_url)) {
      setErr("That does not look like a YouTube link.");
      setBusy(false);
      return;
    }
    if (
      form.audio_url instanceof File &&
      form.audio_url.size > 50 * 1024 * 1024
    ) {
      setErr(
        "Audio is over 50 MB. Compress it, or upload the recording to YouTube instead.",
      );
      setBusy(false);
      return;
    }
    const row = editId ? {} : { ...cfg.defaults };
    for (const [k, , type] of cfg.fields) {
      const v = form[k] ?? (Array.isArray(type) ? type[0] : undefined);
      if (type === "file") {
        if (!(v instanceof File)) continue;
        const path = `${Date.now()}-${v.name.replace(/\s+/g, "_")}`;
        let up;
        try {
          up = await supabase.storage.from("media").upload(path, v);
        } catch (uploadError) {
          setErr(
            uploadError instanceof Error
              ? uploadError.message
              : "Could not upload the audio file.",
          );
          setBusy(false);
          return;
        }
        if (up.error) {
          setErr(up.error.message);
          setBusy(false);
          return;
        }
        row[k] = supabase.storage
          .from("media")
          .getPublicUrl(path).data.publicUrl;
      } else row[k] = v === "" || v === undefined ? null : v;
    }
    const q = editId
      ? supabase.from(cfg.table).update(row).eq("id", editId)
      : supabase.from(cfg.table).insert(row);
    let error;
    try {
      ({ error } = await q);
    } catch (saveError) {
      setErr(
        saveError instanceof Error
          ? saveError.message
          : "Could not save your changes.",
      );
      setBusy(false);
      return;
    }
    if (error) setErr(error.message);
    else {
      setForm({});
      setEditId(null);
      formEl.reset();
      reload();
    }
    setBusy(false);
  }
  const edit = (r) => {
    setEditId(r.id);
    setEditRow(r);
    setForm(
      Object.fromEntries(
        cfg.fields.filter((f) => f[2] !== "file").map(([k]) => [k, r[k] ?? ""]),
      ),
    );
    window.scrollTo(0, 0);
  };
  const act = async (q) => {
    try {
      const { error: actionError } = await q;
      if (actionError) {
        setErr(actionError.message);
        return;
      }
      reload();
    } catch (actionError) {
      setErr(
        actionError instanceof Error
          ? actionError.message
          : "Could not complete the requested action.",
      );
    }
  };

  return (
    <div>
      {!cfg.noAdd && (
        <form className="dash-form" onSubmit={save}>
          {cfg.fields.map(([k, label, type]) => (
            <label className="field" key={k}>
              <span>{label}</span>
              {type === "textarea" ? (
                <textarea value={form[k] || ""} onChange={set(k)} />
              ) : type === "file" ? (
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => setForm({ ...form, [k]: e.target.files[0] })}
                />
              ) : Array.isArray(type) ? (
                <select value={form[k] ?? type[0]} onChange={set(k)}>
                  {type.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={type || "text"}
                  value={form[k] || ""}
                  onChange={set(k)}
                />
              )}
            </label>
          ))}
          <button className="btn btn-sm" disabled={busy}>
            {editId ? "Save changes" : "Add"}
          </button>
          {editId && (
            <button
              type="button"
              className="linkbtn"
              onClick={() => {
                setEditId(null);
                setForm({});
              }}
            >
              {" "}
              Cancel
            </button>
          )}
          {err && <p className="note fail">{err}</p>}
        </form>
      )}
      {error && (
        <p className="note fail" role="alert">
          Could not load {cfg.table}: {error}
        </p>
      )}
      {loading ? (
        <div className="skeleton sk-card" />
      ) : (
        rows.map((r) => (
          <div className="dash-row" key={r.id}>
            <span>{cfg.show(r)}</span>
            <span>
              {cfg.approve && (
                <button
                  onClick={() =>
                    act(
                      supabase
                        .from(cfg.table)
                        .update({ approved: !r.approved })
                        .eq("id", r.id),
                    )
                  }
                >
                  {r.approved ? "Hide" : "Approve"}
                </button>
              )}
              {!cfg.noAdd && <button onClick={() => edit(r)}>Edit</button>}
              <button
                onClick={() =>
                  window.confirm("Delete this?") &&
                  act(supabase.from(cfg.table).delete().eq("id", r.id))
                }
              >
                Delete
              </button>
            </span>
          </div>
        ))
      )}
    </div>
  );
}

// One question per block, blank line between blocks. Put * before the right answer.
function QuizEditor() {
  const { rows, loading, error, reload } = useTable("quizzes");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  async function publish(e) {
    e.preventDefault();
    const qs = text
      .trim()
      .split(/\n\s*\n/)
      .map((b) => {
        const lines = b
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        const opts = lines.slice(1);
        return {
          question: lines[0],
          options: opts.map((o) => o.replace(/^\*/, "").trim()),
          answer: opts.findIndex((o) => o.startsWith("*")),
        };
      });
    if (!title || qs.some((q) => q.options.length < 2 || q.answer < 0))
      return setMsg(
        "Add a title. Each question needs 2 or more options, with * before the correct one.",
      );
    try {
      const { error } = await supabase.rpc("publish_quiz", {
        p_title: title.trim(),
        p_questions: qs,
      });
      if (error) {
        setMsg(error.message);
        return;
      }
      setMsg("Published. This is now the quiz people see.");
      setTitle("");
      setText("");
      reload();
    } catch (error) {
      setMsg(
        error instanceof Error ? error.message : "Could not publish the quiz.",
      );
    }
  }
  return (
    <div>
      <form className="dash-form" onSubmit={publish}>
        <label className="field">
          <span>Quiz title (e.g. Week 50)</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="field">
          <span>
            Questions. Blank line between questions, * before the correct
            answer.
          </span>
          <textarea
            rows="12"
            placeholder={
              "Who led Israel out of Egypt?\nAbraham\n*Moses\nDavid\n\nHow many days did Jesus fast?\n*40\n7"
            }
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <button className="btn btn-sm">Publish quiz</button>
        {msg && <p className="note">{msg}</p>}
      </form>
      <p className="note">The newest quiz is the live one. Past quizzes:</p>
      {error && (
        <p className="note fail" role="alert">
          Could not load quizzes: {error}
        </p>
      )}
      {loading ? (
        <div className="skeleton sk-card" />
      ) : (
        rows.map((r) => (
          <div className="dash-row" key={r.id}>
            <span>{r.title}</span>
            <button
              onClick={async () => {
                if (window.confirm("Delete this quiz and its scores?")) {
                  try {
                    const { error } = await supabase
                      .from("quizzes")
                      .delete()
                      .eq("id", r.id);
                    if (error) {
                      setMsg(error.message);
                      return;
                    }
                    setMsg("Quiz deleted.");
                    reload();
                  } catch (error) {
                    setMsg(
                      error instanceof Error
                        ? error.message
                        : "Could not delete the quiz.",
                    );
                  }
                }
              }}
            >
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default function Dashboard() {
  const [tab, setTab] = useState("Recordings");
  const { role } = useAuth();
  if (!supabase)
    return (
      <p className="center-msg">
        Add your Supabase keys to .env to use the dashboard.
      </p>
    );
  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Dashboard</h1>
          <p>Signed in as {role}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="tabs">
            {[...Object.keys(TABS), "Quiz"].map((t) => (
              <button
                key={t}
                className={"tab" + (tab === t ? " on" : "")}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === "Quiz" ? (
            <QuizEditor />
          ) : (
            <Manager key={tab} cfg={TABS[tab]} />
          )}
        </div>
      </section>
    </>
  );
}
