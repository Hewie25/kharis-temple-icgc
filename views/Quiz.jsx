"use client";
import { useEffect, useState } from "react";
import { useCallback } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { useAuth } from "../components/AuthContext";

export default function Quiz() {
  const { user } = useAuth();
  const [state, setState] = useState("loading");
  const [quiz, setQuiz] = useState(null);
  const [qs, setQs] = useState([]);
  const [board, setBoard] = useState([]);
  const [mine, setMine] = useState(null);
  const [picks, setPicks] = useState({});
  const [err, setErr] = useState("");
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) return setState("none");
    setLoadError("");
    try {
      const { data: q, error: quizError } = await supabase
        .from("quizzes")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1);
      if (quizError) throw quizError;
      if (!q?.length) return setState("none");
      setQuiz(q[0]);
      const [a, b, c] = await Promise.all([
        supabase
          .from("quiz_public")
          .select("*")
          .eq("quiz_id", q[0].id)
          .order("id"),
        supabase
          .from("quiz_leaderboard")
          .select("*")
          .eq("quiz_id", q[0].id)
          .order("score", { ascending: false })
          .order("created_at")
          .limit(10),
        user
          ? supabase
              .from("quiz_scores")
              .select("score,total")
              .eq("quiz_id", q[0].id)
              .eq("user_id", user.id)
              .maybeSingle()
          : Promise.resolve({ data: null, error: null }),
      ]);
      const queryError = a.error || b.error || c.error;
      if (queryError) throw queryError;
      setQs(a.data || []);
      setBoard(b.data || []);
      setMine(c.data);
      setState("ready");
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load the quiz.",
      );
      setState("error");
    }
  }, [user]);
  useEffect(() => {
    load();
  }, [load]);

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (qs.some((_, index) => picks[index] === undefined)) {
      setErr("Please answer every question before submitting.");
      return;
    }
    setSubmitting(true);
    const answers = qs.map((_, i) => picks[i] ?? -1);
    try {
      const { error } = await supabase.rpc("submit_quiz", {
        p_quiz: quiz.id,
        p_answers: answers,
      });
      if (error) {
        setErr(
          error.message.includes("duplicate")
            ? "You have already played this quiz."
            : error.message,
        );
        return;
      }
      await load();
    } catch (error) {
      setErr(
        error instanceof Error ? error.message : "Could not submit your quiz.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (state === "loading")
    return (
      <div className="container">
        <div className="skeleton sk-card" />
      </div>
    );
  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Weekly Quiz</h1>
        </div>
      </section>
      <section className="section">
        <div className="container">
          {state === "error" ? (
            <p className="note fail" role="alert">
              Could not load the quiz: {loadError}
            </p>
          ) : state === "none" ? (
            <p className="center-msg">
              No quiz this week yet. Check back soon!
            </p>
          ) : (
            <>
              <h2>{quiz.title}</h2>
              {mine ? (
                <p className="text">
                  You scored {mine.score} out of {mine.total}. Well done!
                </p>
              ) : !user ? (
                <p className="text">
                  <Link href="/login">Sign in or create an account</Link> to
                  play and appear on the leaderboard.
                </p>
              ) : (
                <form className="auth-box" onSubmit={submit}>
                  {qs.map((q, i) => (
                    <div className="q-block" key={q.id}>
                      <strong>
                        {i + 1}. {q.question}
                      </strong>
                      {q.options.map((o, j) => (
                        <label key={j}>
                          <input
                            type="radio"
                            name={"q" + i}
                            checked={picks[i] === j}
                            onChange={() => setPicks({ ...picks, [i]: j })}
                          />
                          {o}
                        </label>
                      ))}
                    </div>
                  ))}
                  <button className="btn" disabled={submitting}>
                    {submitting ? "Submitting…" : "Submit answers"}
                  </button>
                  {err && <p className="note fail">{err}</p>}
                </form>
              )}
              <h2 style={{ marginTop: 50 }}>Leaderboard</h2>
              {board.length ? (
                <ol className="board">
                  {board.map((s) => (
                    <li key={s.id}>
                      {s.name}: {s.score} / {s.total}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text">No scores yet. Be the first!</p>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
