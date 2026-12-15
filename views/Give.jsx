"use client";
import { useState } from "react";

function Give() {
  const [f, setF] = useState({
    type: "Tithe",
    amount: "",
    name: "",
    email: "",
  });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const live = process.env.NEXT_PUBLIC_GIVING_LIVE === "true";
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setMsg("");
    setBusy(true);
    try {
      const res = await fetch("/api/give", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      const d = await res.json();
      if (d.url) {
        window.location.href = d.url;
        return;
      } // Paystack page: pick MTN MoMo, Telecel Cash or AirtelTigo
      setMsg(
        d.demo
          ? "Demo: online giving is not live yet. Nothing was charged."
          : d.error || "Something went wrong. Please try again.",
      );
    } catch {
      setMsg("Could not connect. Check your internet and try again.");
    }
    setBusy(false);
  }

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Ways to Give</h1>
        </div>
      </section>
      <section className="section give-section">
        <div className="container">
          <p className="quote">
            “The generous soul will be made rich, and he who waters will also be
            watered himself.” – Proverbs 11:25
          </p>
          <div className="grid-3">
            <div className="card">
              <h3>Mobile Money</h3>
              <p>
                Account: XXXXXXXXXX
                <br />
                Name: ICGC Kharis Temple
              </p>
            </div>
            <div className="card">
              <h3>Bank Transfer</h3>
              <p>
                Account: XXXXXXXXXX
                <br />
                Bank: Sample Bank
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="section light">
        <div className="container">
          <h2>Give Online</h2>
          <form className="auth-box" onSubmit={submit}>
            {!live && (
              <p className="demo-tag">
                Demo only. No payment is taken until online giving is switched
                on.
              </p>
            )}
            <label className="field">
              <span>Giving type</span>
              <select value={f.type} onChange={set("type")}>
                <option>Tithe</option>
                <option>Offering</option>
                <option>Project</option>
              </select>
            </label>
            <label className="field">
              <span>Amount (GHS)</span>
              <input
                type="number"
                min="1"
                max="50000"
                required
                value={f.amount}
                onChange={set("amount")}
              />
            </label>
            <label className="field">
              <span>Name (optional)</span>
              <input value={f.name} onChange={set("name")} />
            </label>
            <label className="field">
              <span>Email for your receipt</span>
              <input type="email" value={f.email} onChange={set("email")} />
            </label>
            <button className="btn" disabled={busy}>
              {busy ? "Please wait…" : `Give GHS ${f.amount || "0"}`}
            </button>
            {msg && <p className="note">{msg}</p>}
          </form>
        </div>
      </section>
    </>
  );
}
export default Give;
