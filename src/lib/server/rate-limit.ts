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
    dailyGlobalLimit: readIntEnv("CHAT_DAILY_GLOBAL_LIMIT", 50, 10, 50_000),
    dailyPerIpLimit: readIntEnv("CHAT_DAILY_PER_IP_LIMIT", 40, 2, 1_000),
  };
}

function utcDayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export async function enforceRateLimits(options: {
  ip: string;
  store: RedisStore;
  config?: RateLimitConfig;
}): Promise<void> {
  const config = options.config ?? getRateLimitConfig();
  const ipKey = hashIp(options.ip);
  const day = utcDayKey();

  // Atomic 1 request per second per IP lock.
  const secKey = `rl:ip:1s:${ipKey}`;
  const acquired = await options.store.setNxPx(secKey, "1", config.perIpWindowMs);
  if (!acquired) {
    throw new RateLimitError(
      "You are sending messages too quickly. Please wait a second before sending another.",
      Math.max(1, Math.ceil(config.perIpWindowMs / 1000)),
    );
  }

  // Atomic per-IP daily quota.
  const ipDailyCount = await options.store.incrWithExpire(`rl:daily:ip:${ipKey}:${day}`, 90_000);
  if (ipDailyCount > config.dailyPerIpLimit) {
    throw new RateLimitError(
      "You have reached today's message limit for this visitor session. Please try again tomorrow or reach out via email/LinkedIn.",
      3600,
    );
  }

  // Atomic global daily safety quota for free-tier protection.
  const globalDailyCount = await options.store.incrWithExpire(`rl:daily:global:${day}`, 90_000);
  if (globalDailyCount > config.dailyGlobalLimit) {
    throw new RateLimitError(
      "The portfolio assistant has reached today's usage limit. Please check back tomorrow or contact Mrigendra directly.",
      3600,
    );
  }
}
