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
  const reload = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from(table)
      .select("*")
      .order(orderBy, { ascending, nullsFirst: false });
    setRows(data || []);
    setLoading(false);
  }, [table, orderBy, ascending]);
  useEffect(() => {
    reload();
  }, [reload]);
  return { rows, loading, reload };
}
