import { createFileRoute } from "@tanstack/react-router";
import {
  buildPromptTurns,
  deleteOwnedSession,
  loadOwnedSession,
  saveAndCompactSession,
} from "@/lib/server/conversation-memory";
import { GeminiError, streamGeminiReply } from "@/lib/server/gemini";
import { buildSystemInstructions } from "@/lib/server/profile-context";
import { enforceRateLimits, extractTrustedClientIp, RateLimitError } from "@/lib/server/rate-limit";
import { getRedisStore, RedisError } from "@/lib/server/redis";
import {
  chatRequestSchema,
  detectPromptInjection,
  getTurnstileConfigStatus,
  parseValidatedJson,
  resetRequestSchema,
  ValidationError,
  verifySameOrigin,
  verifyTurnstileToken,
} from "@/lib/server/security";
import { resolveCallerOwnership, SessionError } from "@/lib/server/session";

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

function handleError(error: unknown, setCookieHeader?: string): Response {
  const cookieHeaders = setCookieHeader ? { "set-cookie": setCookieHeader } : undefined;
  if (error instanceof RateLimitError) {
    return jsonResponse({ error: error.message }, error.status, {
      "retry-after": String(error.retryAfterSeconds),
      ...cookieHeaders,
    });
  }
  if (
    error instanceof ValidationError ||
    error instanceof SessionError ||
    error instanceof GeminiError ||
    error instanceof RedisError
  ) {
    return jsonResponse({ error: error.message }, error.status, cookieHeaders);
  }
  console.error(error);
  return jsonResponse(
    { error: "Unable to process your message right now. Please try again." },
    500,
    cookieHeaders,
  );
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      GET: async () => {
        const turnstile = getTurnstileConfigStatus();
        return jsonResponse(
          {
            geminiConfigured: Boolean(process.env["GEMINI_API_KEY"]?.trim()),
            turnstileRequired: turnstile.required,
            turnstileMisconfigured: turnstile.misconfigured,
            ...(turnstile.errorMessage ? { turnstileError: turnstile.errorMessage } : {}),
          },
          200,
        );
      },

      POST: async ({ request }) => {
        const tReqStart = performance.now();
        let ownershipCookie: string | undefined;
        try {
          verifySameOrigin(request);
          const payload = await parseValidatedJson(request, chatRequestSchema);
          const ownership = resolveCallerOwnership(request);
          ownershipCookie = ownership.setCookieHeader;

          const clientIp = extractTrustedClientIp(request);
          await verifyTurnstileToken({
            token: payload.turnstileToken,
            remoteIp: clientIp,
          });
          const tAfterTurnstile = performance.now();

          const store = getRedisStore();
          await enforceRateLimits({ ip: clientIp, sessionId: payload.sessionId, store });

          const existingSession = await loadOwnedSession(
            payload.sessionId,
            ownership.ownerHash,
            store,
          );
          const tAfterRedis = performance.now();

          const injectionCheck = detectPromptInjection(payload.message);
          if (injectionCheck.blocked && injectionCheck.safeReply) {
            const safeReply = injectionCheck.safeReply;
            const stream = new ReadableStream({
              start(controller) {
                const enc = new TextEncoder();
                controller.enqueue(
                  enc.encode(`data: ${JSON.stringify({ type: "delta", text: safeReply })}\n\n`),
                );
                controller.enqueue(enc.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
                controller.close();
              },
            });
            const headers: Record<string, string> = {
              "content-type": "text/event-stream; charset=utf-8",
              "cache-control": "no-store",
            };
            if (ownershipCookie) headers["set-cookie"] = ownershipCookie;
            return new Response(stream, { status: 200, headers });
          }

          const systemPrompt = buildSystemInstructions(existingSession?.summary ?? "");
          const turns = buildPromptTurns(existingSession?.messages ?? [], payload.message);
          const tGeminiStart = performance.now();

          // Pull the first chunk before committing HTTP 200 text/event-stream so
          // upstream Gemini errors (404 model, 401 key, 429 quota, 504 timeout) return proper HTTP status + JSON.
          const iterator = streamGeminiReply({
            systemPrompt,
            turns,
            signal: request.signal,
          });

          const firstStep = await iterator.next();
          const tFirstToken = performance.now();
          if (firstStep.done || !firstStep.value) {
            await iterator.return?.(undefined);
            throw new GeminiError(
              "No response was generated. Please rephrase and try again.",
              502,
              "upstream_error",
            );
          }

          const firstChunk = firstStep.value;
          const encoder = new TextEncoder();
          const stream = new ReadableStream({
            async start(controller) {
              let fullReply = firstChunk;
              try {
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ type: "delta", text: firstChunk })}\n\n`,
                  ),
                );

                while (true) {
                  const step = await iterator.next();
                  if (step.done) break;
                  if (step.value) {
                    fullReply += step.value;
                    controller.enqueue(
                      encoder.encode(
                        `data: ${JSON.stringify({ type: "delta", text: step.value })}\n\n`,
                      ),
                    );
                  }
                }

                await saveAndCompactSession({
                  sessionId: payload.sessionId,
                  ownerHash: ownership.ownerHash,
                  existingSession,
                  userMessage: payload.message,
                  assistantMessage: fullReply.trim(),
                  store,
                });
                const tDone = performance.now();

                console.info("[api/chat] timing", {
                  turnstileMs: Math.round(tAfterTurnstile - tReqStart),
                  redisMs: Math.round(tAfterRedis - tAfterTurnstile),
                  geminiFirstTokenMs: Math.round(tFirstToken - tGeminiStart),
                  streamAndSaveMs: Math.round(tDone - tFirstToken),
                  totalMs: Math.round(tDone - tReqStart),
                  historyLen: existingSession?.messages.length ?? 0,
                });

                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
              } catch (err) {
                console.error("[api/chat] stream interrupted", {
                  error: err instanceof Error ? err.message : String(err),
                });
                const message =
                  err instanceof GeminiError || err instanceof RedisError
                    ? err.message
                    : "The response was interrupted. Please try again.";
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ type: "error", error: message })}\n\n`),
                );
              } finally {
                await iterator.return?.(undefined);
                controller.close();
              }
            },
          });

          const headers: Record<string, string> = {
            "content-type": "text/event-stream; charset=utf-8",
            "cache-control": "no-store",
            "x-accel-buffering": "no",
            connection: "keep-alive",
          };
          if (ownershipCookie) headers["set-cookie"] = ownershipCookie;
          return new Response(stream, { status: 200, headers });
        } catch (error) {
          return handleError(error, ownershipCookie);
        }
      },

      DELETE: async ({ request }) => {
        let ownershipCookie: string | undefined;
        try {
          verifySameOrigin(request);
          const payload = await parseValidatedJson(request, resetRequestSchema);
          const ownership = resolveCallerOwnership(request);
          ownershipCookie = ownership.setCookieHeader;

          const store = getRedisStore();
          await deleteOwnedSession(payload.sessionId, ownership.ownerHash, store);

          return jsonResponse(
            { ok: true },
            200,
            ownershipCookie ? { "set-cookie": ownershipCookie } : undefined,
          );
        } catch (error) {
          return handleError(error, ownershipCookie);
        }
      },
    },
  },
});
