import { NextRequest, NextResponse } from "next/server";
import {
  isValidMode,
  MAX_INPUT_CHARS,
  MODE_MAP,
  PRO_MAX_INPUT_CHARS,
  type RewriteModeId,
} from "@/lib/modes";
import { demoRewrite } from "@/lib/demoRewriter";
import {
  checkAndIncrementUsage,
  getDailyFreeLimit,
  getUsageStatus,
} from "@/lib/rateLimit";
import { countWords } from "@/lib/diff";
import { getClientIp, isProRequest } from "@/lib/proAuth";

// Allow up to 30 seconds on Vercel Serverless Functions for long essays
export const maxDuration = 30;

const UPSTREAM_TIMEOUT_MS = 25_000;
const NO_STORE_HEADERS = { "Cache-Control": "no-store, max-age=0" };

type EngineType = "gemini" | "openai" | "ollama" | "demo";

function getActiveProvider(): { engine: EngineType; model: string } {
  if (process.env.GEMINI_API_KEY?.trim()) {
    return {
      engine: "gemini",
      model: process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
    };
  }
  if (process.env.OPENAI_API_KEY?.trim()) {
    return {
      engine: "openai",
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
    };
  }
  if (process.env.OLLAMA_BASE_URL?.trim()) {
    return {
      engine: "ollama",
      model: process.env.OLLAMA_MODEL?.trim() || "llama3.2",
    };
  }
  return {
    engine: "demo",
    model: "built-in-demo",
  };
}

function getVariationHint(variation: number): string {
  return variation > 0
    ? " Provide a fresh alternative phrasing distinct from an earlier attempt."
    : "";
}

async function rewriteWithGemini(
  text: string,
  mode: RewriteModeId,
  model: string,
  variation: number
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY!.trim();
  const modeConfig = MODE_MAP[mode];

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    body: JSON.stringify({
      systemInstruction: {
        parts: [
          { text: `${modeConfig.systemPrompt}${getVariationHint(variation)}` },
        ],
      },
      contents: [
        {
          role: "user",
          parts: [{ text }],
        },
      ],
      generationConfig: {
        temperature: variation > 0 ? 0.85 : 0.6,
        maxOutputTokens: 4096,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const result = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();

  if (!result) {
    throw new Error("Gemini API returned an empty response.");
  }
  return result;
}

async function rewriteWithOpenAI(
  text: string,
  mode: RewriteModeId,
  model: string,
  variation: number
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY!.trim();
  const baseUrl = (
    process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1"
  ).replace(/\/+$/, "");
  const modeConfig = MODE_MAP[mode];

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    body: JSON.stringify({
      model,
      temperature: variation > 0 ? 0.85 : 0.6,
      messages: [
        {
          role: "system",
          content: `${modeConfig.systemPrompt}${getVariationHint(variation)}`,
        },
        {
          role: "user",
          content: text,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const result = data.choices?.[0]?.message?.content?.trim();
  if (!result) {
    throw new Error("OpenAI API returned an empty response.");
  }
  return result;
}

async function rewriteWithOllama(
  text: string,
  mode: RewriteModeId,
  model: string,
  variation: number
): Promise<string> {
  const baseUrl = process.env.OLLAMA_BASE_URL!.trim().replace(/\/+$/, "");
  const modeConfig = MODE_MAP[mode];

  const response = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    body: JSON.stringify({
      model,
      stream: false,
      options: {
        temperature: variation > 0 ? 0.85 : 0.6,
      },
      messages: [
        {
          role: "system",
          content: `${modeConfig.systemPrompt}${getVariationHint(variation)}`,
        },
        {
          role: "user",
          content: text,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Ollama API error (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    message?: { content?: string };
  };

  const result = data.message?.content?.trim();
  if (!result) {
    throw new Error("Ollama returned an empty response.");
  }
  return result;
}

export async function GET(request: NextRequest) {
  const provider = getActiveProvider();
  const isPro = isProRequest(request);
  const ip = getClientIp(request);
  const usage = await getUsageStatus(ip);

  return NextResponse.json(
    {
      engine: provider.engine,
      model: provider.model,
      isPro,
      dailyLimit: usage.dailyLimit,
      usedToday: usage.usedToday,
      remainingToday: isPro ? null : usage.remainingToday,
      maxChars: isPro ? PRO_MAX_INPUT_CHARS : MAX_INPUT_CHARS,
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let body: { text?: unknown; mode?: unknown; variation?: unknown };
  try {
    body = (await request.json()) as {
      text?: unknown;
      mode?: unknown;
      variation?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const isPro = isProRequest(request);
    const maxChars = isPro ? PRO_MAX_INPUT_CHARS : MAX_INPUT_CHARS;

    const rawText = typeof body.text === "string" ? body.text.trim() : "";
    if (!rawText) {
      return NextResponse.json(
        { error: "Please enter or paste some text to rewrite." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (rawText.length > maxChars) {
      return NextResponse.json(
        {
          error: isPro
            ? `Text exceeds the ${PRO_MAX_INPUT_CHARS.toLocaleString()} character limit.`
            : `Text exceeds the ${MAX_INPUT_CHARS.toLocaleString()} character limit for free rewrites. Upgrade to Pro for up to 25,000 characters.`,
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const mode: RewriteModeId = isValidMode(body.mode) ? body.mode : "standard";
    const variation =
      typeof body.variation === "number" && Number.isFinite(body.variation)
        ? Math.max(0, Math.floor(body.variation))
        : 0;

    // Rate-limit check per client IP (bypassed for active Pro subscribers)
    const ip = getClientIp(request);
    const dailyLimit = getDailyFreeLimit();
    let usagePayload: {
      usedToday: number;
      dailyLimit: number;
      remainingToday: number | null;
    };

    if (isPro) {
      usagePayload = {
        usedToday: 0,
        dailyLimit,
        remainingToday: null,
      };
    } else {
      const usage = await checkAndIncrementUsage(ip);
      if (!usage.allowed) {
        return NextResponse.json(
          {
            error: `You have reached today's free limit of ${usage.dailyLimit} rewrites. Come back tomorrow or upgrade to Pro for unlimited rewrites.`,
            code: "RATE_LIMIT_EXCEEDED",
            usage,
          },
          { status: 429, headers: NO_STORE_HEADERS }
        );
      }
      usagePayload = {
        usedToday: usage.usedToday,
        dailyLimit: usage.dailyLimit,
        remainingToday: usage.remainingToday,
      };
    }

    const provider = getActiveProvider();
    let rewrittenText = "";

    if (provider.engine === "gemini") {
      rewrittenText = await rewriteWithGemini(
        rawText,
        mode,
        provider.model,
        variation
      );
    } else if (provider.engine === "openai") {
      rewrittenText = await rewriteWithOpenAI(
        rawText,
        mode,
        provider.model,
        variation
      );
    } else if (provider.engine === "ollama") {
      rewrittenText = await rewriteWithOllama(
        rawText,
        mode,
        provider.model,
        variation
      );
    } else {
      // Built-in Demo Engine so the website works immediately out of the box
      rewrittenText = demoRewrite(rawText, mode, variation);
    }

    return NextResponse.json(
      {
        rewrittenText,
        mode,
        engine: provider.engine,
        model: provider.model,
        isPro,
        maxChars,
        stats: {
          originalWords: countWords(rawText),
          rewrittenWords: countWords(rewrittenText),
        },
        usage: usagePayload,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[/api/rewrite] Error:", error);
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    return NextResponse.json(
      {
        error: isTimeout
          ? "The AI model took too long to respond. Please try again with shorter text."
          : "Something went wrong while rewriting your text. Please check your API key configuration or try again.",
      },
      { status: isTimeout ? 504 : 500, headers: NO_STORE_HEADERS }
    );
  }
}
