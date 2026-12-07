import { NextResponse } from "next/server";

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
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
