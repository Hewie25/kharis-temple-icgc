import { NextResponse } from "next/server";

// Asks Paystack directly whether a payment really succeeded. Never trust the browser's word for it.
export async function GET(req) {
  const ref = new URL(req.url).searchParams.get("reference") || "";
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key)
    return NextResponse.json(
      { ok: false },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  if (!/^[\w.=-]{4,100}$/.test(ref))
    return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`,
      { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" },
    );
    const d = await res.json();
    const ok =
      res.ok &&
      !!d.status &&
      d.data?.status === "success" &&
      d.data?.currency === "GHS" &&
      d.data?.reference === ref &&
      Number.isFinite(d.data?.amount) &&
      d.data.amount > 0;
    return NextResponse.json(
      { ok, amount: ok ? d.data.amount / 100 : null },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
