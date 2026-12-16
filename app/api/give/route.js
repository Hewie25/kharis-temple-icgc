import { NextResponse } from "next/server";

const TYPES = ["Tithe", "Offering", "Project"];

// Starts a Paystack payment. The secret key stays on the server; the amount is checked here, not trusted from the browser.
export async function POST(req) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) return NextResponse.json({ demo: true }); // no key yet: the page shows the demo message

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const { type, amount, name, email } = body;
  const amountText = String(amount ?? "");
  const ghs = Number(amountText);
  if (
    !TYPES.includes(type) ||
    !/^\d{1,5}(?:\.\d{1,2})?$/.test(amountText) ||
    !(ghs >= 1 && ghs <= 50000)
  ) {
    return NextResponse.json(
      { error: "Please check the giving type and amount (GHS 1 to 50,000)." },
      { status: 400 },
    );
  }
  const mail =
    (typeof email === "string" ? email.trim() : "") ||
    process.env.GIVING_FALLBACK_EMAIL; // Paystack needs an email
  if (!mail || !/^\S+@\S+\.\S+$/.test(mail)) {
    return NextResponse.json(
      { error: "Please enter a valid email for your receipt." },
      { status: 400 },
    );
  }
  const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  try {
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: mail,
        amount: Math.round(ghs * 100), // Paystack wants pesewas
        currency: "GHS",
        callback_url: `${site}/give/thanks`,
        metadata: {
          giving_type: type,
          giver_name: String(name || "").slice(0, 80),
        },
      }),
    });
    const data = await res.json();
    const checkoutUrl = data.data?.authorization_url;
    let checkout;
    try {
      checkout = new URL(checkoutUrl);
    } catch {
      checkout = null;
    }
    if (
      !res.ok ||
      !data.status ||
      checkout?.protocol !== "https:" ||
      checkout.hostname !== "checkout.paystack.com"
    )
      return NextResponse.json(
        { error: "Could not start the payment. Please try again." },
        { status: 502 },
      );
    return NextResponse.json({ url: checkoutUrl });
  } catch {
    return NextResponse.json(
      { error: "Could not reach the payment service. Please try again." },
      { status: 502 },
    );
  }
}
