"use client";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "./supabase";
export default function useTable(
  table,
  orderBy = "created_at",
  ascending = false,
) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(!!supabase);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setError("");
    try {
      const { data, error: queryError } = await supabase
        .from(table)
        .select("*")
        .order(orderBy, { ascending, nullsFirst: false });
      if (queryError) {
        setError(queryError.message);
        setRows([]);
        return;
      }
      setRows(data || []);
    } catch (queryError) {
      setError(
        queryError instanceof Error
          ? queryError.message
          : "Could not load data.",
      );
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [table, orderBy, ascending]);
  useEffect(() => {
    reload();
  }, [reload]);
  return { rows, loading, error, reload };
}
