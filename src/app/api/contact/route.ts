import { NextRequest, NextResponse } from "next/server";

const NO_STORE_HEADERS = { "Cache-Control": "no-store, max-age=0" };

export async function POST(request: NextRequest) {
  let body: {
    name?: unknown;
    email?: unknown;
    message?: unknown;
    website?: unknown;
  };
  try {
    body = (await request.json()) as {
      name?: unknown;
      email?: unknown;
      message?: unknown;
      website?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Silent honeypot check against spam bots
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json(
      { delivered: true, mode: "filtered" },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Please fill out your name, email, and message." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (message.length > 5000) {
    return NextResponse.json(
      { error: "Message must be under 5,000 characters." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail =
    process.env.CONTACT_TO_EMAIL?.trim() ||
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "AI Text Rewriter <onboarding@resend.dev>";

  // If Resend is configured, deliver the email directly server-side
  if (resendApiKey && toEmail) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[AI Text Rewriter] New message from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("[/api/contact] Resend error:", res.status, errText);
        return NextResponse.json(
          {
            delivered: false,
            mode: "mailto-fallback",
            error: "Direct email service is unavailable; please send via your email app.",
          },
          { status: 200, headers: NO_STORE_HEADERS }
        );
      }

      return NextResponse.json(
        { delivered: true, mode: "resend" },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    } catch (err) {
      console.error("[/api/contact] Network error:", err);
      return NextResponse.json(
        { delivered: false, mode: "mailto-fallback" },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }
  }

  // Graceful fallback when RESEND_API_KEY is not configured yet
  return NextResponse.json(
    { delivered: false, mode: "mailto-fallback" },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
