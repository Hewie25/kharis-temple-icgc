import { NextResponse } from "next/server";

// Asks Paystack directly whether a payment really succeeded. Never trust the browser's word for it.
export async function GET(req) {
  const ref = new URL(req.url).searchParams.get("reference") || "";
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !/^[\w.=-]{4,100}$/.test(ref))
    return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`,
      { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" },
    );
    const d = await res.json();
    const ok = !!d.status && d.data?.status === "success";
    return NextResponse.json({ ok, amount: ok ? d.data.amount / 100 : null });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
