// Lightweight in-memory daily rate limiter.
// For high-traffic multi-region Vercel deployments, swap this Map for Upstash Redis.

interface UsageRecord {
  day: string;
  count: number;
}

const usageMap = new Map<string, UsageRecord>();

function getUtcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDailyFreeLimit(): number {
  const parsed = Number(process.env.DAILY_FREE_LIMIT);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.floor(parsed);
  }
  return 20;
}

export function getUsageStatus(identifier: string): {
  usedToday: number;
  dailyLimit: number;
  remainingToday: number;
} {
  const dailyLimit = getDailyFreeLimit();
  const today = getUtcDay();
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

export function checkAndIncrementUsage(identifier: string): {
  allowed: boolean;
  usedToday: number;
  dailyLimit: number;
  remainingToday: number;
} {
  const dailyLimit = getDailyFreeLimit();
  const today = getUtcDay();

  // Opportunistic cleanup to keep memory bounded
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
