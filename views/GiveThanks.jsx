"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function GiveThanks() {
  const [s, setS] = useState({ state: "checking" });
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("reference");
    if (!ref) return setS({ state: "none" });
    fetch("/api/give/verify?reference=" + encodeURIComponent(ref))
      .then((r) => r.json())
      .then((d) =>
        setS(d.ok ? { state: "ok", amount: d.amount } : { state: "failed" }),
      )
      .catch(() => setS({ state: "failed" }));
  }, []);
  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Thank You</h1>
        </div>
      </section>
      <section className="section">
        <div className="container center-msg">
          {s.state === "checking" && <p>Confirming your payment…</p>}
          {s.state === "ok" && (
            <p className="text">
              Your gift of GHS {s.amount} was received. May God bless you
              abundantly.
            </p>
          )}
          {s.state === "failed" && (
            <p className="text">
              We could not confirm this payment. If money left your account,
              please contact the church and quote your payment reference.
            </p>
          )}
          {s.state === "none" && <p className="text">No payment found.</p>}
          <p className="cta">
            <Link href="/" className="btn">
              Back to Home
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
