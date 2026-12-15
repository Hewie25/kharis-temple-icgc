"use client";
import { useEffect, useState } from "react";
// Branded splash: shows until the page has loaded (5s safety limit).
export default function Boot() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const hide = () => setTimeout(() => setDone(true), 300);
    if (document.readyState === "complete") hide();
    else window.addEventListener("load", hide, { once: true });
    const t = setTimeout(() => setDone(true), 5000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div id="boot" className={done ? "done" : ""}>
      <img src="/logo.png" width="110" height="110" alt="" />
    </div>
  );
}
