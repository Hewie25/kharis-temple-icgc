"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";
// This only hides the page. The real protection is the database rules in schema.sql.
export default function StaffRoute({ children }) {
  const router = useRouter();
  const { user, role, ready, isStaff, authError } = useAuth();
  const waiting = !ready || (user && role === null);
  useEffect(() => {
    if (!waiting && !authError && !isStaff) router.replace("/login");
  }, [waiting, authError, isStaff, router]);
  if (authError) {
    return (
      <p className="center-msg" role="alert">
        Could not verify staff access: {authError}
      </p>
    );
  }
  return waiting || !isStaff ? (
    <p className="center-msg">Loading…</p>
  ) : (
    children
  );
}
