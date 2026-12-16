import "@tanstack/react-start/server-only";
import { createHash } from "node:crypto";
import type { RedisStore } from "./redis";

export class RateLimitError extends Error {
  readonly status = 429;
  readonly retryAfterSeconds: number;

  constructor(message: string, retryAfterSeconds = 1) {
    super(message);
    this.name = "RateLimitError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export type RateLimitConfig = {
  perIpWindowMs: number;
  dailyGlobalLimit: number;
  dailyPerIpLimit: number;
  dailyPerSessionLimit: number;
};

const IPV4_RE = /^(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
const IPV6_RE = /^[0-9a-f:]{2,45}$/i;

function isValidIp(candidate: string): boolean {
  return IPV4_RE.test(candidate) || (candidate.includes(":") && IPV6_RE.test(candidate));
}

function pickFirstValidIp(rawHeader: string | null): string | null {
  if (!rawHeader) return null;
  const parts = rawHeader.split(",");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed && isValidIp(trimmed)) {
      return trimmed;
    }
  }
  return null;
}

/**
 * Extracts client IP preferring platform-injected trusted headers on Vercel/Cloudflare
 * over general proxy X-Forwarded-For chains.
 */
export function extractTrustedClientIp(request: Request): string {
  const vercelIp = pickFirstValidIp(request.headers.get("x-vercel-forwarded-for"));
  if (vercelIp) return vercelIp;

  const cfIp = pickFirstValidIp(request.headers.get("cf-connecting-ip"));
  if (cfIp) return cfIp;

  const realIp = pickFirstValidIp(request.headers.get("x-real-ip"));
  if (realIp) return realIp;

  // In non-Vercel local/custom proxies, take the right-most valid entry appended by the edge proxy.
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const candidates = xff
      .split(",")
      .map((s) => s.trim())
      .reverse();
    for (const candidate of candidates) {
      if (isValidIp(candidate)) return candidate;
    }
  }

  return "127.0.0.1";
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(`ip:${ip}`).digest("hex").slice(0, 24);
}

function readIntEnv(name: string, fallback: number, min: number, max: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return fallback;
  return parsed;
}

export function getRateLimitConfig(): RateLimitConfig {
  return {
    perIpWindowMs: readIntEnv("CHAT_RATE_LIMIT_WINDOW_MS", 1_000, 500, 60_000),
    dailyGlobalLimit: readIntEnv("CHAT_DAILY_GLOBAL_LIMIT", 200, 10, 50_000),
    dailyPerIpLimit: readIntEnv("CHAT_DAILY_PER_IP_LIMIT", 150, 2, 5_000),
    dailyPerSessionLimit: readIntEnv("CHAT_DAILY_PER_SESSION_LIMIT", 150, 2, 5_000),
  };
}

function utcDayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

function cooldownMsForBurstStrikes(strikes: number): number {
  if (strikes >= 8) return 30_000;
  if (strikes >= 5) return 15_000;
  if (strikes >= 3) return 5_000;
  return 0;
}

const RATE_LIMIT_LUA = `
local cdKey = KEYS[1]
local secKey = KEYS[2]
local abuseKey = KEYS[3]
local ipDailyKey = KEYS[4]
local globalDailyKey = KEYS[5]
local sessionDailyKey = KEYS[6]

local windowMs = tonumber(ARGV[1])
local dailyIpLimit = tonumber(ARGV[2])
local dailyGlobalLimit = tonumber(ARGV[3])
local dailySessionLimit = tonumber(ARGV[4])
local hasSession = tonumber(ARGV[5])

local activeCd = redis.call('GET', cdKey)
if activeCd then
  return {'COOLDOWN', tonumber(activeCd) or 5}
end

local acquired = redis.call('SET', secKey, '1', 'PX', windowMs, 'NX')
if not acquired then
  local strikes = redis.call('INCR', abuseKey)
  if strikes == 1 then
    redis.call('EXPIRE', abuseKey, 60)
  end
  local retrySec = math.max(1, math.ceil(windowMs / 1000))
  if strikes >= 8 then
    retrySec = 30
  elseif strikes >= 5 then
    retrySec = 15
  elseif strikes >= 3 then
    retrySec = 5
  end
  if strikes >= 3 then
    redis.call('SET', cdKey, tostring(retrySec), 'EX', retrySec)
  end
  return {'BURST', retrySec}
end

local ipCount = redis.call('INCR', ipDailyKey)
if ipCount == 1 then redis.call('EXPIRE', ipDailyKey, 90000) end
if ipCount > dailyIpLimit then
  return {'IP_DAILY', 3600}
end

if hasSession == 1 then
  local sessCount = redis.call('INCR', sessionDailyKey)
  if sessCount == 1 then redis.call('EXPIRE', sessionDailyKey, 90000) end
  if sessCount > dailySessionLimit then
    return {'SESSION_DAILY', 3600}
  end
end

local globalCount = redis.call('INCR', globalDailyKey)
if globalCount == 1 then redis.call('EXPIRE', globalDailyKey, 90000) end
if globalCount > dailyGlobalLimit then
  return {'GLOBAL_DAILY', 3600}
end

return {'OK', 0}
`;

function throwForLimitCode(code: string, retrySec: number): void {
  if (code === "COOLDOWN" || code === "BURST") {
    throw new RateLimitError(
      `Slow down a bit, please wait ${retrySec} second${retrySec === 1 ? "" : "s"} before sending another message.`,
      retrySec,
    );
  }
  if (code === "IP_DAILY") {
    throw new RateLimitError(
      "Looks like you've sent quite a few messages today! Please try again tomorrow, or reach out to Mrigendra directly via email or LinkedIn.",
      3600,
    );
  }
  if (code === "SESSION_DAILY") {
    throw new RateLimitError(
      "This conversation has reached today's message limit. Please start again tomorrow or reach out to Mrigendra directly via email or LinkedIn.",
      3600,
    );
  }
  if (code === "GLOBAL_DAILY") {
    throw new RateLimitError(
      "The chat has hit its daily usage cap for today to keep things running smoothly. Feel free to check back tomorrow or contact Mrigendra directly via email or LinkedIn.",
      3600,
    );
  }
}

export async function enforceRateLimits(options: {
  ip: string;
  sessionId?: string;
  store: RedisStore;
  config?: RateLimitConfig;
}): Promise<void> {
  const config = options.config ?? getRateLimitConfig();
  const ipKey = hashIp(options.ip);
  const day = utcDayKey();

  const cooldownKey = `rl:ip:cooldown:${ipKey}`;
  const secKey = `rl:ip:1s:${ipKey}`;
  const abuseKey = `rl:ip:abuse:${ipKey}`;
  const ipDailyKey = `rl:daily:ip:${ipKey}:${day}`;
  const globalDailyKey = `rl:daily:global:${day}`;
  const sessionDailyKey = options.sessionId
    ? `rl:daily:session:${options.sessionId}:${day}`
    : `rl:daily:session:unused:${day}`;

  // Fast single-round-trip Lua execution when backed by Upstash Redis.
  if (options.store.evalLua) {
    const res = await options.store.evalLua<[string, number]>(
      RATE_LIMIT_LUA,
      [cooldownKey, secKey, abuseKey, ipDailyKey, globalDailyKey, sessionDailyKey],
      [
        String(config.perIpWindowMs),
        String(config.dailyPerIpLimit),
        String(config.dailyGlobalLimit),
        String(config.dailyPerSessionLimit),
        options.sessionId ? "1" : "0",
      ],
    );
    const code = res?.[0] ?? "OK";
    const retrySec = Number(res?.[1] ?? 1);
    if (code !== "OK") {
      throwForLimitCode(code, retrySec);
    }
    return;
  }

  // Fallback for in-memory dev/test store.
  const activeCooldown = await options.store.get(cooldownKey);
  if (activeCooldown) {
    const retrySec = Math.max(1, Number.parseInt(activeCooldown, 10) || 5);
    throwForLimitCode("COOLDOWN", retrySec);
  }

  const acquired = await options.store.setNxPx(secKey, "1", config.perIpWindowMs);
  if (!acquired) {
    const strikes = await options.store.incrWithExpire(abuseKey, 60);
    const cooldownMs = cooldownMsForBurstStrikes(strikes);
    const retrySec =
      cooldownMs > 0
        ? Math.ceil(cooldownMs / 1000)
        : Math.max(1, Math.ceil(config.perIpWindowMs / 1000));

    if (cooldownMs > 0) {
      await options.store.set(cooldownKey, String(retrySec), retrySec);
    }
    throwForLimitCode("BURST", retrySec);
  }

  const ipDailyCount = await options.store.incrWithExpire(ipDailyKey, 90_000);
  if (ipDailyCount > config.dailyPerIpLimit) {
    throwForLimitCode("IP_DAILY", 3600);
  }

  if (options.sessionId) {
    const sessionDailyCount = await options.store.incrWithExpire(sessionDailyKey, 90_000);
    if (sessionDailyCount > config.dailyPerSessionLimit) {
      throwForLimitCode("SESSION_DAILY", 3600);
    }
  }

  const globalDailyCount = await options.store.incrWithExpire(globalDailyKey, 90_000);
  if (globalDailyCount > config.dailyGlobalLimit) {
    throwForLimitCode("GLOBAL_DAILY", 3600);
  }
}
