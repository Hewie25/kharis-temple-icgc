"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";
// This only hides the page. The real protection is the database rules in schema.sql.
export default function StaffRoute({ children }) {
  const router = useRouter();
  const { user, role, ready, isStaff } = useAuth();
  const waiting = !ready || (user && role === null);
  useEffect(() => {
    if (!waiting && !isStaff) router.replace("/login");
  }, [waiting, isStaff, router]);
  return waiting || !isStaff ? (
    <p className="center-msg">Loading…</p>
  ) : (
    children
  );
}
