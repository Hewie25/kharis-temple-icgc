"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
export default function Login() {
  const [signup, setSignup] = useState(false);
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");
  const nav = useRouter();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setMsg("");
    if (!supabase)
      return setMsg("Not connected yet. Add your Supabase keys to .env first.");
    const { error } = signup
      ? await supabase.auth.signUp({
          email: f.email,
          password: f.password,
          options: { data: { full_name: f.name } },
        })
      : await supabase.auth.signInWithPassword({
          email: f.email,
          password: f.password,
        });
    if (error) return setMsg(error.message);
    if (signup)
      setMsg("Account created. If asked, confirm your email, then sign in.");
    else nav.push("/quiz");
  }
  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>{signup ? "Join Us" : "Sign In"}</h1>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <form className="auth-box" onSubmit={submit}>
            {signup && (
              <label className="field">
                <span>Name (shown on the leaderboard)</span>
                <input required value={f.name} onChange={set("name")} />
              </label>
            )}
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                required
                value={f.email}
                onChange={set("email")}
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                minLength="6"
                required
                value={f.password}
                onChange={set("password")}
              />
            </label>
            <button className="btn">
              {signup ? "Create account" : "Sign in"}
            </button>
            {msg && <p className="note">{msg}</p>}
            <p className="note">
              <button
                type="button"
                className="linkbtn"
                onClick={() => setSignup(!signup)}
              >
                {signup
                  ? "I already have an account"
                  : "New here? Create an account"}
              </button>
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
