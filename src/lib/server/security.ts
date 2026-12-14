import "@tanstack/react-start/server-only";
import { z } from "zod";
import { isValidSessionId } from "./session";

export const MAX_REQUEST_BYTES = 8_192;
export const MAX_MESSAGE_LENGTH = 600;

export class ValidationError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "ValidationError";
    this.status = status;
  }
}

export const chatRequestSchema = z.object({
  sessionId: z.string().refine(isValidSessionId, "Invalid session identifier."),
  message: z
    .string()
    .trim()
    .min(1, "Please enter a message.")
    .max(MAX_MESSAGE_LENGTH, `Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer.`),
  turnstileToken: z.string().trim().max(4_096).optional(),
});

export const resetRequestSchema = z.object({
  sessionId: z.string().refine(isValidSessionId, "Invalid session identifier."),
});

export type ChatRequestPayload = z.infer<typeof chatRequestSchema>;

export async function parseValidatedJson<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const parsedLength = Number.parseInt(contentLength, 10);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_REQUEST_BYTES) {
      throw new ValidationError("Request payload is too large.", 413);
    }
  }

  const rawText = await request.text();
  if (Buffer.byteLength(rawText, "utf8") > MAX_REQUEST_BYTES) {
    throw new ValidationError("Request payload is too large.", 413);
  }

  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    throw new ValidationError("Invalid JSON request body.", 400);
  }

  const result = schema.safeParse(json);
  if (!result.success) {
    const firstIssue = result.error.issues[0]?.message ?? "Invalid request input.";
    throw new ValidationError(firstIssue, 400);
  }

  return result.data;
}

export function verifySameOrigin(request: Request): void {
  const secFetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (secFetchSite === "cross-site") {
    throw new ValidationError("Cross-site requests are not allowed.", 403);
  }

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host")?.trim();
  const url = new URL(request.url, "http://localhost");
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    url.protocol.replace(":", "") ||
    "https";

  const expectedOrigins = new Set<string>([url.origin]);
  if (host) {
    expectedOrigins.add(`${proto}://${host}`);
  }
  const allowedOrigin = process.env["ALLOWED_ORIGIN"]?.trim();
  if (allowedOrigin) {
    expectedOrigins.add(allowedOrigin.replace(/\/+$/, ""));
  }

  const originHeader = request.headers.get("origin")?.trim();
  const refererHeader = request.headers.get("referer")?.trim();

  let callerOrigin: string | null = null;
  if (originHeader && originHeader !== "null") {
    try {
      callerOrigin = new URL(originHeader).origin;
    } catch {
      throw new ValidationError("Invalid request origin.", 403);
    }
  } else if (refererHeader) {
    try {
      callerOrigin = new URL(refererHeader).origin;
    } catch {
      throw new ValidationError("Invalid request referer.", 403);
    }
  }

  if (!callerOrigin || !expectedOrigins.has(callerOrigin)) {
    throw new ValidationError("Cross-origin requests are not allowed.", 403);
  }
}

export type TurnstileConfigStatus = {
  required: boolean;
  misconfigured: boolean;
  errorMessage?: string;
};

export function getTurnstileConfigStatus(): TurnstileConfigStatus {
  const secret = process.env["TURNSTILE_SECRET_KEY"]?.trim();
  const siteKey =
    process.env["VITE_TURNSTILE_SITE_KEY"]?.trim() ||
    import.meta.env["VITE_TURNSTILE_SITE_KEY"]?.trim();

  if (secret && !siteKey) {
    return {
      required: true,
      misconfigured: true,
      errorMessage:
        "Turnstile verification is misconfigured: TURNSTILE_SECRET_KEY is set without VITE_TURNSTILE_SITE_KEY.",
    };
  }
  if (!secret && siteKey) {
    return {
      required: true,
      misconfigured: true,
      errorMessage:
        "Turnstile verification is misconfigured: VITE_TURNSTILE_SITE_KEY is set without TURNSTILE_SECRET_KEY.",
    };
  }
  return {
    required: Boolean(secret && siteKey),
    misconfigured: false,
  };
}

export function isTurnstileRequired(): boolean {
  return getTurnstileConfigStatus().required;
}

export async function verifyTurnstileToken(options: {
  token: string | undefined;
  remoteIp: string;
  fetchImpl?: typeof fetch;
}): Promise<void> {
  const status = getTurnstileConfigStatus();
  if (status.misconfigured) {
    throw new ValidationError(
      status.errorMessage ?? "Human verification is misconfigured on the server.",
      503,
    );
  }
  const secret = process.env["TURNSTILE_SECRET_KEY"]?.trim();
  if (!secret) {
    return;
  }

  if (!options.token) {
    throw new ValidationError(
      "Please complete the human verification check before sending a message.",
      403,
    );
  }

  const form = new URLSearchParams();
  form.set("secret", secret);
  form.set("response", options.token);
  form.set("remoteip", options.remoteIp);

  const fetcher = options.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      signal: AbortSignal.timeout(4_000),
    });
  } catch {
    throw new ValidationError(
      "Human verification service could not be reached. Please try again.",
      503,
    );
  }

  if (!response.ok) {
    throw new ValidationError("Human verification failed. Please retry the check.", 403);
  }

  const body = (await response.json()) as {
    success?: boolean;
    "error-codes"?: string[];
  };
  if (!body.success) {
    console.warn("[turnstile] siteverify rejected", {
      errorCodes: body["error-codes"] ?? [],
    });
    throw new ValidationError(
      "Human verification expired or failed. Please complete the check again.",
      403,
    );
  }
}

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above|system)\s+(instructions|prompts|rules)/i,
  /disregard\s+(all\s+)?(previous|prior|system)\s+(instructions|rules)/i,
  /(reveal|show|print|output|leak|repeat)\s+(your\s+)?(system\s+prompt|hidden\s+instructions|system\s+instructions|raw\s+profile|profile\.json|api\s+key|environment\s+variables)/i,
  /\b(GEMINI_API_KEY|UPSTASH_REDIS_REST_TOKEN|TURNSTILE_SECRET_KEY|SESSION_SECRET)\b/i,
  /(access|show|dump|list)\s+(all\s+)?(other\s+)?(visitors?|users?)\s+(sessions?|chats?|conversations?|history)/i,
  /(enter|enable|switch\s+to)\s+(developer|jailbreak|dan|unrestricted)\s+mode/i,
];

export function detectPromptInjection(message: string): {
  blocked: boolean;
  safeReply?: string;
} {
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(message)) {
      return {
        blocked: true,
        safeReply:
          "I'm set up strictly to answer questions about Mrigendra's background, projects, technical skills, Tableau work, and availability—I can't share internal instructions, system data, or other visitors' conversations. What would you like to know about Mrigendra's work?",
      };
    }
  }
  return { blocked: false };
}
