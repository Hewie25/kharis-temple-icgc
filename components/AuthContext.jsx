"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const Ctx = createContext({});
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [ready, setReady] = useState(!supabase);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    let authChanged = false;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      authChanged = true;
      if (!active) return;
      setAuthError("");
      setUser(session?.user ?? null);
      setReady(true);
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (active && !authChanged) setUser(data.session?.user ?? null);
      })
      .catch((error) => {
        if (!active || authChanged) return;
        setAuthError(
          error instanceof Error ? error.message : "Could not load session.",
        );
      })
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setRole(null);
      setAuthError("");
      return;
    }

    let active = true;
    setRole(null);
    supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAuthError(error.message);
          return;
        }
        setAuthError("");
        setRole(data?.role ?? "member");
      })
      .catch((error) => {
        if (!active) return;
        setAuthError(
          error instanceof Error
            ? error.message
            : "Could not verify account role.",
        );
      });

    return () => {
      active = false;
    };
  }, [user]);

  const value = {
    user,
    role,
    ready,
    authError,
    isStaff: !!role && role !== "member",
    signOut: () => supabase.auth.signOut(),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
