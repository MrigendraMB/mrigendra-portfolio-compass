import "@tanstack/react-start/server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const OWNER_COOKIE_NAME = "mrigendra_chat_owner";
const OWNER_COOKIE_MAX_AGE_SEC = 60 * 60 * 24;

export class SessionError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "SessionError";
    this.status = status;
  }
}

export function isValidSessionId(sessionId: string): boolean {
  return UUID_V4_RE.test(sessionId);
}

function getSessionSecret(): string {
  const explicit = process.env["SESSION_SECRET"]?.trim();
  if (explicit && explicit.length >= 16) return explicit;

  const fallbackKey = process.env["GEMINI_API_KEY"]?.trim();
  if (fallbackKey) {
    return createHash("sha256").update(`session-hmac:${fallbackKey}`).digest("hex");
  }

  if (process.env["NODE_ENV"] === "production" || process.env["VERCEL"] === "1") {
    throw new SessionError("Server session secret is not configured.", 503);
  }
  return "local-dev-session-secret-not-for-prod";
}

function signOwnerId(ownerId: string): string {
  const sig = createHmac("sha256", getSessionSecret()).update(ownerId).digest("base64url");
  return `${ownerId}.${sig}`;
}

function verifySignedOwnerCookie(cookieValue: string | undefined): string | null {
  if (!cookieValue) return null;
  const dot = cookieValue.indexOf(".");
  if (dot <= 0) return null;

  const ownerId = cookieValue.slice(0, dot);
  const providedSig = cookieValue.slice(dot + 1);
  if (!/^[0-9a-f]{32,64}$/i.test(ownerId) || !providedSig) return null;

  const expectedSig = createHmac("sha256", getSessionSecret()).update(ownerId).digest("base64url");
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }
  return ownerId;
}

function parseCookieHeader(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return undefined;
}

export function hashOwnerId(ownerId: string): string {
  return createHash("sha256").update(ownerId).digest("hex");
}

function buildOwnerCookieHeader(ownerId: string, isSecureRequest: boolean): string {
  const signed = encodeURIComponent(signOwnerId(ownerId));
  const parts = [
    `${OWNER_COOKIE_NAME}=${signed}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${OWNER_COOKIE_MAX_AGE_SEC}`,
  ];
  if (isSecureRequest) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export type CallerOwnership = {
  ownerHash: string;
  setCookieHeader?: string;
};

export function resolveCallerOwnership(request: Request): CallerOwnership {
  const rawCookie = parseCookieHeader(request.headers.get("cookie"), OWNER_COOKIE_NAME);
  const verifiedOwnerId = verifySignedOwnerCookie(rawCookie);

  if (verifiedOwnerId) {
    return {
      ownerHash: hashOwnerId(verifiedOwnerId),
    };
  }

  const newOwnerId = randomBytes(16).toString("hex");
  const url = new URL(request.url, "http://localhost");
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const isSecure = proto === "https" || process.env["VERCEL"] === "1";

  return {
    ownerHash: hashOwnerId(newOwnerId),
    setCookieHeader: buildOwnerCookieHeader(newOwnerId, isSecure),
  };
}

export function assertSessionOwnership(
  existingOwnerHash: string | undefined,
  callerOwnerHash: string,
): void {
  if (!existingOwnerHash) return;
  const a = Buffer.from(existingOwnerHash);
  const b = Buffer.from(callerOwnerHash);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new SessionError("Session access denied for this visitor.", 403);
  }
}
