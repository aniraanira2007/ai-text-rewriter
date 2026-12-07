import crypto from "crypto";
import type { NextRequest } from "next/server";

export const PRO_COOKIE_NAME = "atr_pro_session";

function getSigningSecret(): string {
  return (
    process.env.PRO_TOKEN_SECRET?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.OPENAI_API_KEY?.trim() ||
    "ai-text-rewriter-local-signing-secret"
  );
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
}

export function createProToken(keyFingerprint: string): string {
  const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days
  const payload = `pro.${keyFingerprint}.${expiresAt}`;
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function verifyProToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "pro") return false;

  const [prefix, fingerprint, expiresStr, providedSig] = parts;
  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return false;
  }

  const expectedSig = signPayload(`${prefix}.${fingerprint}.${expiresStr}`);
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function isProRequest(request: NextRequest): boolean {
  const token = request.cookies.get(PRO_COOKIE_NAME)?.value;
  return verifyProToken(token);
}

export function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  return (
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local-user"
  );
}

/**
 * Validates a Pro license key against:
 * 1) PRO_ACCESS_KEYS env var (comma-separated list for Stripe/Gumroad/manual codes)
 * 2) Lemon Squeezy License API when LEMONSQUEEZY_ENABLED=true
 */
export async function validateLicenseKey(
  rawKey: string
): Promise<{ valid: boolean; reason?: string }> {
  const key = rawKey.trim();
  if (!key || key.length < 6) {
    return { valid: false, reason: "Please enter a valid Pro license key." };
  }

  // 1. Check static PRO_ACCESS_KEYS list (works with Stripe / Gumroad / custom keys)
  const configuredKeys = (process.env.PRO_ACCESS_KEYS ?? "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  for (const validKey of configuredKeys) {
    const a = Buffer.from(key, "utf8");
    const b = Buffer.from(validKey, "utf8");
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return { valid: true };
    }
  }

  // 2. Check Lemon Squeezy License API if enabled
  if (process.env.LEMONSQUEEZY_ENABLED === "true") {
    try {
      const res = await fetch(
        "https://api.lemonsqueezy.com/v1/licenses/validate",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/x-www-form-urlencoded",
          },
          signal: AbortSignal.timeout(10_000),
          body: new URLSearchParams({ license_key: key }),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          valid?: boolean;
          meta?: { store_id?: number };
        };
        const expectedStore = Number(process.env.LEMONSQUEEZY_STORE_ID);
        const storeMatches =
          !expectedStore || data.meta?.store_id === expectedStore;
        if (data.valid && storeMatches) {
          return { valid: true };
        }
      }
    } catch (err) {
      console.error("[proAuth] Lemon Squeezy validation error:", err);
      return {
        valid: false,
        reason: "Could not verify license key right now. Please try again.",
      };
    }
  }

  if (
    configuredKeys.length === 0 &&
    process.env.LEMONSQUEEZY_ENABLED !== "true"
  ) {
    return {
      valid: false,
      reason:
        "Pro keys are not configured on this server yet. Set PRO_ACCESS_KEYS or LEMONSQUEEZY_ENABLED=true in environment variables.",
    };
  }

  return { valid: false, reason: "Invalid or expired Pro license key." };
}
