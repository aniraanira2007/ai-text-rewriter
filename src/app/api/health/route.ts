import { NextResponse } from "next/server";
import { isRedisRateLimitEnabled } from "@/lib/rateLimit";

export async function GET() {
  const engine = process.env.GEMINI_API_KEY?.trim()
    ? "gemini"
    : process.env.OPENAI_API_KEY?.trim()
      ? "openai"
      : process.env.OLLAMA_BASE_URL?.trim()
        ? "ollama"
        : "demo";

  return NextResponse.json(
    {
      status: "ok",
      engine,
      rateLimiter: isRedisRateLimitEnabled() ? "upstash-redis" : "memory",
      emailDelivery: process.env.RESEND_API_KEY?.trim() ? "resend" : "mailto",
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
