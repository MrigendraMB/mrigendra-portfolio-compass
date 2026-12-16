import "@tanstack/react-start/server-only";

export class RedisError extends Error {
  readonly status: number;

  constructor(message: string, status = 503) {
    super(message);
    this.name = "RedisError";
    this.status = status;
  }
}

export interface RedisStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
  setNxPx(key: string, value: string, ttlMs: number): Promise<boolean>;
  incrWithExpire(key: string, ttlSeconds: number): Promise<number>;
  evalLua?<T = unknown>(script: string, keys: string[], args: string[]): Promise<T>;
}

const REDIS_TIMEOUT_MS = 3_500;

export function isUpstashConfigured(): boolean {
  return Boolean(
    process.env["UPSTASH_REDIS_REST_URL"]?.trim() &&
    process.env["UPSTASH_REDIS_REST_TOKEN"]?.trim(),
  );
}

export function createUpstashStore(url: string, token: string): RedisStore {
  const baseUrl = url.replace(/\/+$/, "");

  async function exec<T>(command: unknown[]): Promise<T> {
    let response: Response;
    try {
      response = await fetch(baseUrl, {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify(command),
        signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
      });
    } catch {
      throw new RedisError("Session storage is temporarily unreachable.", 503);
    }

    if (!response.ok) {
      throw new RedisError("Session storage request failed.", 503);
    }

    const payload = (await response.json()) as { result?: T; error?: string };
    if (payload.error) {
      throw new RedisError("Session storage returned an error.", 503);
    }
    return payload.result as T;
  }

  async function pipeline(
    commands: unknown[][],
  ): Promise<Array<{ result?: unknown; error?: string }>> {
    let response: Response;
    try {
      response = await fetch(`${baseUrl}/pipeline`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify(commands),
        signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
      });
    } catch {
      throw new RedisError("Session storage is temporarily unreachable.", 503);
    }

    if (!response.ok) {
      throw new RedisError("Session storage pipeline failed.", 503);
    }

    const results = (await response.json()) as Array<{ result?: unknown; error?: string }>;
    for (const item of results) {
      if (item.error) {
        throw new RedisError("Session storage pipeline error.", 503);
      }
    }
    return results;
  }

  return {
    async get(key) {
      const result = await exec<string | null>(["GET", key]);
      return typeof result === "string" ? result : null;
    },
    async set(key, value, ttlSeconds) {
      await exec<string>(["SET", key, value, "EX", ttlSeconds]);
    },
    async del(key) {
      await exec<number>(["DEL", key]);
    },
    async setNxPx(key, value, ttlMs) {
      const result = await exec<string | null>(["SET", key, value, "PX", ttlMs, "NX"]);
      return result === "OK";
    },
    async incrWithExpire(key, ttlSeconds) {
      // Atomic Lua script: increment and set TTL on first creation in a single Redis round-trip.
      const luaScript =
        "local current = redis.call('INCR', KEYS[1]); if current == 1 then redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1])); end; return current;";
      const count = await exec<number>(["EVAL", luaScript, 1, key, String(ttlSeconds)]);
      return typeof count === "number" ? count : Number(count ?? 0);
    },
    async evalLua<T = unknown>(script: string, keys: string[], args: string[]): Promise<T> {
      return exec<T>(["EVAL", script, keys.length, ...keys, ...args]);
    },
  };
}

// Development-only in-memory store used strictly when running locally without Upstash env vars.
// Never permitted in production or Vercel deployments.
type MemoryEntry = { value: string; expiresAt: number };
const devEntries = new Map<string, MemoryEntry>();
let warnedDevMemory = false;

export function createMemoryStore(): RedisStore {
  function getValid(key: string): MemoryEntry | undefined {
    const entry = devEntries.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      devEntries.delete(key);
      return undefined;
    }
    return entry;
  }

  return {
    async get(key) {
      return getValid(key)?.value ?? null;
    },
    async set(key, value, ttlSeconds) {
      devEntries.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
    },
    async del(key) {
      devEntries.delete(key);
    },
    async setNxPx(key, value, ttlMs) {
      if (getValid(key)) return false;
      devEntries.set(key, { value, expiresAt: Date.now() + ttlMs });
      return true;
    },
    async incrWithExpire(key, ttlSeconds) {
      const existing = getValid(key);
      if (!existing) {
        devEntries.set(key, { value: "1", expiresAt: Date.now() + ttlSeconds * 1000 });
        return 1;
      }
      const next = Number(existing.value) + 1;
      existing.value = String(next);
      return next;
    },
  };
}

export function clearMemoryStoreForTests(): void {
  devEntries.clear();
}

export function getRedisStore(): RedisStore {
  const url = process.env["UPSTASH_REDIS_REST_URL"]?.trim();
  const token = process.env["UPSTASH_REDIS_REST_TOKEN"]?.trim();
  if (url && token) {
    return createUpstashStore(url, token);
  }

  const isProduction = process.env["NODE_ENV"] === "production" || process.env["VERCEL"] === "1";
  if (isProduction) {
    throw new RedisError(
      "Redis session storage is not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.",
      503,
    );
  }

  if (!warnedDevMemory) {
    warnedDevMemory = true;
    console.warn(
      "[portfolio-chat] UPSTASH_REDIS_REST_URL/TOKEN not set; using local dev-only memory store.",
    );
  }
  return createMemoryStore();
}
