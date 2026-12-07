import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createProToken,
  isProRequest,
  PRO_COOKIE_NAME,
  validateLicenseKey,
} from "@/lib/proAuth";
import { MAX_INPUT_CHARS, PRO_MAX_INPUT_CHARS } from "@/lib/modes";

const NO_STORE_HEADERS = { "Cache-Control": "no-store, max-age=0" };

export async function GET(request: NextRequest) {
  const active = isProRequest(request);
  return NextResponse.json(
    {
      active,
      maxChars: active ? PRO_MAX_INPUT_CHARS : MAX_INPUT_CHARS,
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let body: { licenseKey?: unknown };
  try {
    body = (await request.json()) as { licenseKey?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const licenseKey =
    typeof body.licenseKey === "string" ? body.licenseKey.trim() : "";

  const result = await validateLicenseKey(licenseKey);
  if (!result.valid) {
    return NextResponse.json(
      { error: result.reason || "Invalid license key." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const fingerprint = crypto
    .createHash("sha256")
    .update(licenseKey)
    .digest("hex")
    .slice(0, 12);

  const token = createProToken(fingerprint);
  const response = NextResponse.json(
    {
      active: true,
      maxChars: PRO_MAX_INPUT_CHARS,
    },
    { headers: NO_STORE_HEADERS }
  );

  response.cookies.set(PRO_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json(
    { active: false, maxChars: MAX_INPUT_CHARS },
    { headers: NO_STORE_HEADERS }
  );
  response.cookies.delete(PRO_COOKIE_NAME);
  return response;
}
