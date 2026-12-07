// Hybrid daily rate limiter:
// - Uses Upstash Redis REST API automatically when UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set
//   (persistent across all Vercel serverless instances).
// - Falls back seamlessly to in-memory Map for local dev or zero-config launch.

interface UsageRecord {
  day: string;
  count: number;
}

export interface UsageStatus {
  usedToday: number;
  dailyLimit: number;
  remainingToday: number;
}

export interface RateLimitResult extends UsageStatus {
  allowed: boolean;
}

const usageMap = new Map<string, UsageRecord>();

function getUtcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isRedisRateLimitEnabled(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

export function getDailyFreeLimit(): number {
  const parsed = Number(process.env.DAILY_FREE_LIMIT);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.floor(parsed);
  }
  return 20;
}

async function upstashPipeline(
  commands: Array<Array<string | number>>
): Promise<Array<{ result?: unknown; error?: string }> | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(4000),
      body: JSON.stringify(commands),
    });
    if (!res.ok) return null;
    return (await res.json()) as Array<{ result?: unknown; error?: string }>;
  } catch {
    return null;
  }
}

export async function getUsageStatus(identifier: string): Promise<UsageStatus> {
  const dailyLimit = getDailyFreeLimit();
  const today = getUtcDay();

  if (isRedisRateLimitEnabled()) {
    const key = `atr:rl:${today}:${identifier}`;
    const pipeline = await upstashPipeline([["GET", key]]);
    if (pipeline && pipeline[0] && !pipeline[0].error) {
      const count = Number(pipeline[0].result ?? 0) || 0;
      return {
        usedToday: count,
        dailyLimit,
        remainingToday: Math.max(0, dailyLimit - count),
      };
    }
  }

  const existing = usageMap.get(identifier);
  if (!existing || existing.day !== today) {
    return {
      usedToday: 0,
      dailyLimit,
      remainingToday: dailyLimit,
    };
  }

  return {
    usedToday: existing.count,
    dailyLimit,
    remainingToday: Math.max(0, dailyLimit - existing.count),
  };
}

export async function checkAndIncrementUsage(
  identifier: string
): Promise<RateLimitResult> {
  const dailyLimit = getDailyFreeLimit();
  const today = getUtcDay();

  if (isRedisRateLimitEnabled()) {
    const key = `atr:rl:${today}:${identifier}`;
    const pipeline = await upstashPipeline([
      ["INCR", key],
      ["EXPIRE", key, 90000, "NX"],
    ]);
    if (pipeline && pipeline[0] && !pipeline[0].error) {
      const nextCount = Number(pipeline[0].result ?? 1) || 1;
      if (nextCount > dailyLimit) {
        return {
          allowed: false,
          usedToday: dailyLimit,
          dailyLimit,
          remainingToday: 0,
        };
      }
      return {
        allowed: true,
        usedToday: nextCount,
        dailyLimit,
        remainingToday: Math.max(0, dailyLimit - nextCount),
      };
    }
  }

  // Opportunistic memory cleanup
  if (usageMap.size > 5000) {
    for (const [key, rec] of usageMap.entries()) {
      if (rec.day !== today) {
        usageMap.delete(key);
      }
    }
  }

  const existing = usageMap.get(identifier);
  if (!existing || existing.day !== today) {
    usageMap.set(identifier, { day: today, count: 1 });
    return {
      allowed: true,
      usedToday: 1,
      dailyLimit,
      remainingToday: Math.max(0, dailyLimit - 1),
    };
  }

  if (existing.count >= dailyLimit) {
    return {
      allowed: false,
      usedToday: existing.count,
      dailyLimit,
      remainingToday: 0,
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    usedToday: existing.count,
    dailyLimit,
    remainingToday: Math.max(0, dailyLimit - existing.count),
  };
}
