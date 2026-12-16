import { useCallback, useEffect, useRef, useState } from "react";
import type { UIMessage } from "ai";
import { AlertCircle, ArrowUp, ArrowUpRight, RotateCcw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";

const starterPrompts = [
  "Tell me about Mrigendra.",
  "What projects has he worked on?",
  "What are his technical skills?",
  "Tell me about his AI/ML experience.",
  "Can I contact him about an opportunity?",
];

const SESSION_STORAGE_KEY = "mrigendra_portfolio_chat_session_id";
const MAX_INPUT_CHARS = 600;
const TURNSTILE_EXECUTE_TIMEOUT_MS = 20_000;

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: "dark" | "light" | "auto";
      size?: "normal" | "compact" | "flexible";
      appearance?: "always" | "execute" | "interaction-only";
      execution?: "render" | "execute";
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: (errorCode?: string) => void;
      "timeout-callback"?: () => void;
      "before-interactive-callback"?: () => void;
      "after-interactive-callback"?: () => void;
    },
  ) => string;
  execute: (containerOrId: string | HTMLElement) => void;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export function generateSecureUuidV4(): string | null {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === "function") {
    return cryptoObj.randomUUID();
  }
  if (cryptoObj && typeof cryptoObj.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    cryptoObj.getRandomValues(bytes);
    bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
    bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  return null;
}

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function getOrCreateSessionId(): string | null {
  if (typeof window === "undefined") {
    return "00000000-0000-4000-8000-000000000000";
  }
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && UUID_V4_RE.test(existing)) {
      return existing;
    }
  } catch {
    // Ignore storage read errors in restricted environments
  }

  const created = generateSecureUuidV4();
  if (!created) return null;

  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
  } catch {
    // Ignore storage write errors in restricted environments
  }
  return created;
}

function rotateSessionId(): string | null {
  const next = generateSecureUuidV4();
  if (!next) return null;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }
  return next;
}

let turnstileScriptPromise: Promise<void> | null = null;
function loadTurnstileScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.turnstile) return Promise.resolve();
  if (turnstileScriptPromise) return turnstileScriptPromise;

  turnstileScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      turnstileScriptPromise = null;
      reject(new Error("Could not load verification script."));
    };
    document.head.appendChild(script);
  });
  return turnstileScriptPromise;
}

type PendingTokenResolver = {
  resolve: (token: string) => void;
  reject: (err: Error) => void;
};

export function Assistant({ focusOnMount = false }: { focusOnMount?: boolean }) {
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedText, setFailedText] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(() => getOrCreateSessionId());
  const [serverTurnstileRequired, setServerTurnstileRequired] = useState(false);
  const [interactiveChallenge, setInteractiveChallenge] = useState(false);

  const textarea = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetId = useRef<string | null>(null);
  const tokenRef = useRef<string | undefined>(undefined);
  const pendingTokenRef = useRef<PendingTokenResolver | null>(null);
  const inFlightRef = useRef(false);
  const needsResetRef = useRef(false);
  const interactiveRequiredRef = useRef(false);

  const siteKey = import.meta.env["VITE_TURNSTILE_SITE_KEY"]?.trim();

  const rejectPendingToken = useCallback((message: string) => {
    if (pendingTokenRef.current) {
      const pending = pendingTokenRef.current;
      pendingTokenRef.current = null;
      pending.reject(new Error(message));
    }
  }, []);

  useEffect(() => {
    if (focusOnMount) textarea.current?.focus();
    return () => {
      abortRef.current?.abort();
    };
  }, [focusOnMount]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/chat", { method: "GET", credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            turnstileRequired?: boolean;
            turnstileMisconfigured?: boolean;
            turnstileError?: string;
          } | null,
        ) => {
          if (cancelled || !data) return;
          if (typeof data.turnstileRequired === "boolean") {
            setServerTurnstileRequired(data.turnstileRequired);
          }
          if (data.turnstileMisconfigured) {
            setErrorMsg(
              data.turnstileError ??
                "Human verification is partially configured on the server. Chat is temporarily unavailable.",
            );
          }
        },
      )
      .catch(() => {
        // Non-fatal capability check
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!siteKey || !turnstileContainerRef.current) return;
    let active = true;

    loadTurnstileScript()
      .then(() => {
        if (!active || !turnstileContainerRef.current || !window.turnstile) return;
        if (turnstileWidgetId.current) return;
        turnstileContainerRef.current.innerHTML = "";
        inFlightRef.current = false;
        needsResetRef.current = false;
        interactiveRequiredRef.current = false;
        tokenRef.current = undefined;

        turnstileWidgetId.current = window.turnstile.render(turnstileContainerRef.current, {
          sitekey: siteKey,
          theme: "dark",
          size: "flexible",
          appearance: "interaction-only",
          execution: "execute",
          callback: (token) => {
            if (!active) return;
            inFlightRef.current = false;
            needsResetRef.current = true;
            interactiveRequiredRef.current = false;
            setInteractiveChallenge(false);
            setErrorMsg(null);
            if (pendingTokenRef.current) {
              const pending = pendingTokenRef.current;
              pendingTokenRef.current = null;
              pending.resolve(token);
            } else {
              tokenRef.current = token;
            }
          },
          "before-interactive-callback": () => {
            if (!active) return;
            interactiveRequiredRef.current = true;
            if (pendingTokenRef.current) {
              setInteractiveChallenge(true);
            }
          },
          "after-interactive-callback": () => {
            if (active) {
              interactiveRequiredRef.current = false;
              setInteractiveChallenge(false);
            }
          },
          "expired-callback": () => {
            if (!active) return;
            inFlightRef.current = false;
            needsResetRef.current = true;
            interactiveRequiredRef.current = false;
            tokenRef.current = undefined;
            setInteractiveChallenge(false);
            if (pendingTokenRef.current) {
              rejectPendingToken("Verification token expired. Please try sending again.");
            } else if (turnstileWidgetId.current && window.turnstile) {
              // Quietly refresh expired pre-warmed tokens in the background.
              try {
                window.turnstile.reset(turnstileWidgetId.current);
                needsResetRef.current = false;
                inFlightRef.current = true;
                window.turnstile.execute(turnstileWidgetId.current);
              } catch {
                inFlightRef.current = false;
              }
            }
          },
          "timeout-callback": () => {
            if (!active) return;
            inFlightRef.current = false;
            needsResetRef.current = true;
            interactiveRequiredRef.current = false;
            tokenRef.current = undefined;
            setInteractiveChallenge(false);
            rejectPendingToken("Human verification timed out. Please try sending again.");
          },
          "error-callback": (errorCode) => {
            if (!active) return;
            inFlightRef.current = false;
            needsResetRef.current = true;
            interactiveRequiredRef.current = false;
            tokenRef.current = undefined;
            setInteractiveChallenge(false);
            const hostname = typeof window !== "undefined" ? window.location.hostname : "unknown";
            console.warn("[turnstile] verification error", {
              errorCode: errorCode ?? "unknown",
              hostname,
            });
            if (errorCode === "110200") {
              rejectPendingToken(
                `Human verification error (110200) for "${hostname}". Open http://localhost:8080 or ensure "${hostname}" is allowed in Cloudflare Turnstile.`,
              );
              return;
            }
            rejectPendingToken(
              errorCode
                ? `Human verification error (${errorCode}) on "${hostname}". Ensure this domain is allowed in Cloudflare Turnstile.`
                : "Human verification failed. Ensure this domain is allowed in Cloudflare Turnstile.",
            );
          },
        });

        // Quietly pre-warm a single-use token so the first Send starts immediately without waiting.
        if (turnstileWidgetId.current) {
          try {
            inFlightRef.current = true;
            window.turnstile.execute(turnstileWidgetId.current);
          } catch {
            inFlightRef.current = false;
          }
        }
      })
      .catch(() => {
        if (active) {
          setErrorMsg("Could not load Turnstile verification. Check your network connection.");
        }
      });

    return () => {
      active = false;
      tokenRef.current = undefined;
      inFlightRef.current = false;
      needsResetRef.current = false;
      interactiveRequiredRef.current = false;
      setInteractiveChallenge(false);
      rejectPendingToken("Verification cancelled.");
      if (turnstileWidgetId.current && window.turnstile) {
        try {
          window.turnstile.remove(turnstileWidgetId.current);
        } catch {
          // Ignore cleanup failure
        }
        turnstileWidgetId.current = null;
      }
    };
  }, [siteKey, rejectPendingToken]);

  const acquireFreshTurnstileToken = useCallback(async (): Promise<string | undefined> => {
    if (!siteKey) {
      if (serverTurnstileRequired) {
        throw new Error(
          "Human verification is required by the server, but VITE_TURNSTILE_SITE_KEY is missing.",
        );
      }
      return undefined;
    }

    // Consume an unspent token if one was already issued (never reuse a token).
    if (tokenRef.current) {
      const fresh = tokenRef.current;
      tokenRef.current = undefined;
      return fresh;
    }

    await loadTurnstileScript();
    if (!window.turnstile || !turnstileWidgetId.current) {
      throw new Error("Human verification is still initializing. Please try again in a moment.");
    }

    const widgetId = turnstileWidgetId.current;
    const reusingInFlight = inFlightRef.current;

    return new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => {
        if (pendingTokenRef.current) {
          pendingTokenRef.current = null;
          inFlightRef.current = false;
          needsResetRef.current = true;
          setInteractiveChallenge(false);
          reject(new Error("Human verification timed out. Please try again."));
        }
      }, TURNSTILE_EXECUTE_TIMEOUT_MS);

      pendingTokenRef.current = {
        resolve: (token) => {
          clearTimeout(timer);
          resolve(token);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      };

      // Reuse an already-running pre-warm execution instead of resetting and restarting it.
      if (reusingInFlight) {
        if (interactiveRequiredRef.current) {
          setInteractiveChallenge(true);
        }
        return;
      }

      try {
        if (needsResetRef.current) {
          window.turnstile?.reset(widgetId);
          needsResetRef.current = false;
        }
        interactiveRequiredRef.current = false;
        inFlightRef.current = true;
        window.turnstile?.execute(widgetId);
      } catch {
        clearTimeout(timer);
        inFlightRef.current = false;
        pendingTokenRef.current = null;
        reject(new Error("Could not start human verification. Please refresh and try again."));
      }
    });
  }, [siteKey, serverTurnstileRequired]);

  const resetTurnstileWidget = useCallback(() => {
    // Avoid redundant reset/execute if a fresh token is already ready or pre-warming is in flight.
    if (tokenRef.current || inFlightRef.current) return;
    setInteractiveChallenge(false);
    interactiveRequiredRef.current = false;
    if (turnstileWidgetId.current && window.turnstile) {
      try {
        if (needsResetRef.current) {
          window.turnstile.reset(turnstileWidgetId.current);
          needsResetRef.current = false;
        }
        inFlightRef.current = true;
        window.turnstile.execute(turnstileWidgetId.current);
      } catch {
        inFlightRef.current = false;
      }
    }
  }, []);

  async function resetConversation() {
    if (busy) return;
    const oldSessionId = sessionId;
    const nextSessionId = rotateSessionId();
    setSessionId(nextSessionId);
    setMessages([]);
    setErrorMsg(null);
    setFailedText(null);
    resetTurnstileWidget();
    textarea.current?.focus();

    try {
      if (oldSessionId) {
        await fetch("/api/chat", {
          method: "DELETE",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ sessionId: oldSessionId }),
        });
      }
    } catch {
      // Local reset remains complete even if network fails
    }
  }

  async function send(rawText: string, options?: { skipUserAppend?: boolean }) {
    const text = rawText.trim();
    if (!text || busy) return;

    if (text.length > MAX_INPUT_CHARS) {
      setErrorMsg(`Please keep messages under ${MAX_INPUT_CHARS} characters.`);
      return;
    }

    if (!sessionId) {
      setErrorMsg(
        "Secure session generation is unavailable in this browser environment. Please use a modern browser over HTTPS or localhost.",
      );
      return;
    }

    const userMessageId = generateSecureUuidV4() ?? `user-${Date.now()}`;
    const assistantMessageId = generateSecureUuidV4() ?? `assistant-${Date.now()}`;

    // Optimistic UI: render the user's message, clear input, and show thinking indicator immediately.
    setErrorMsg(null);
    setFailedText(null);
    setBusy(true);
    if (!options?.skipUserAppend) {
      setMessages((old) => [
        ...old,
        { id: userMessageId, role: "user", parts: [{ type: "text", text }] },
      ]);
      setInput("");
    }

    let turnstileToken: string | undefined;
    try {
      turnstileToken = await acquireFreshTurnstileToken();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Human verification failed.");
      setFailedText(text);
      setBusy(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const fetchPromise = fetch("/api/chat", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: text,
          ...(turnstileToken ? { turnstileToken } : {}),
        }),
        signal: controller.signal,
      });

      // The single-use token is now in flight to /api/chat; pre-warm the next token in parallel.
      if (turnstileToken) {
        resetTurnstileWidget();
      }

      const response = await fetchPromise;

      if (!response.ok) {
        let errText = "Could not reach the assistant. Please try again.";
        try {
          const data = (await response.json()) as { error?: string };
          if (data.error) errText = data.error;
        } catch {
          // Use generic message
        }
        setErrorMsg(errText);
        setFailedText(text);
        return;
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.includes("text/event-stream") || !response.body) {
        const data = (await response.json()) as { reply?: string; error?: string };
        if (data.error) {
          setErrorMsg(data.error);
          setFailedText(text);
          return;
        }
        if (data.reply) {
          setMessages((old) => [
            ...old,
            {
              id: assistantMessageId,
              role: "assistant",
              parts: [{ type: "text", text: data.reply! }],
            },
          ]);
        }
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";
      let bubbleCreated = false;

      const processEventBlock = (eventBlock: string) => {
        const dataLines = eventBlock
          .split(/\r?\n/)
          .filter((l) => l.startsWith("data:"))
          .map((l) => l.slice(5).trim());
        if (dataLines.length === 0) return;

        for (const raw of dataLines) {
          if (!raw) continue;
          try {
            const payload = JSON.parse(raw) as {
              type?: string;
              text?: string;
              error?: string;
            };
            if (payload.type === "delta" && typeof payload.text === "string") {
              accumulated += payload.text;
              if (!bubbleCreated) {
                bubbleCreated = true;
                setMessages((old) => [
                  ...old,
                  {
                    id: assistantMessageId,
                    role: "assistant",
                    parts: [{ type: "text", text: accumulated }],
                  },
                ]);
              } else {
                setMessages((old) =>
                  old.map((m) =>
                    m.id === assistantMessageId
                      ? { ...m, parts: [{ type: "text", text: accumulated }] }
                      : m,
                  ),
                );
              }
            } else if (payload.type === "error") {
              setErrorMsg(payload.error ?? "The stream was interrupted. Please try again.");
              setFailedText(text);
              if (!accumulated.trim() && bubbleCreated) {
                setMessages((old) => old.filter((m) => m.id !== assistantMessageId));
              }
            }
          } catch {
            // Ignore malformed SSE frame
          }
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? "";

        for (const event of events) {
          processEventBlock(event);
        }
      }

      buffer += decoder.decode();
      if (buffer.trim()) {
        processEventBlock(buffer);
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setErrorMsg("Connection interrupted. Please try sending your message again.");
        setFailedText(text);
      }
    } finally {
      abortRef.current = null;
      setBusy(false);
      // Clear single-use token and reset widget quietly so the next message gets a fresh token.
      resetTurnstileWidget();
      textarea.current?.focus();
    }
  }

  return (
    <section
      className="chat-card"
      id="portfolio-qa"
      aria-label="Chat with Mrigendra's AI representative"
    >
      <div className="chat-heading">
        <div className="flex items-center gap-3">
          <span className="agent-mark">AI</span>
          <div>
            <h2 className="chat-title">Ask Mrigendra&apos;s Assistant</h2>
            <p className="chat-label">DIGITAL REPRESENTATIVE · SESSION MEMORY</p>
          </div>
        </div>
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="New conversation"
            title="New conversation"
            disabled={busy}
            onClick={resetConversation}
          >
            <RotateCcw />
          </Button>
        )}
      </div>

      {messages.length === 0 ? (
        <>
          <p className="chat-welcome">
            Ask about my projects, skills, Tableau work, education, or opportunities. I remember
            context across our conversation.
          </p>
          <div className="quick-prompts">
            {starterPrompts.map((prompt) => (
              <Button
                key={prompt}
                variant="outline"
                className="chat-prompt"
                disabled={busy}
                onClick={() => send(prompt)}
              >
                {prompt}
                <ArrowUpRight className="size-3" />
              </Button>
            ))}
          </div>
        </>
      ) : (
        <Conversation className="h-72">
          <ConversationContent className="gap-5 p-4">
            {messages.map((message) => (
              <Message key={message.id} from={message.role}>
                <MessageContent>
                  {message.parts.map((part, i) =>
                    part.type === "text" ? (
                      <MessageResponse key={i}>{part.text}</MessageResponse>
                    ) : null,
                  )}
                </MessageContent>
              </Message>
            ))}
            {busy && <Shimmer className="text-xs">Thinking…</Shimmer>}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
      )}

      {errorMsg && (
        <div className="chat-error" role="alert">
          <AlertCircle className="size-3.5 shrink-0" />
          <span className="flex-1">{errorMsg}</span>
          {failedText && !busy && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-6 px-2 text-[10px]"
              onClick={() => send(failedText, { skipUserAppend: true })}
            >
              Retry
            </Button>
          )}
        </div>
      )}

      {siteKey && (
        <div
          className={
            interactiveChallenge ? "chat-turnstile chat-turnstile-active" : "chat-turnstile"
          }
        >
          {interactiveChallenge && (
            <p className="text-[11px] text-muted-foreground mb-2">
              Quick security check required before sending your message:
            </p>
          )}
          <div ref={turnstileContainerRef} />
        </div>
      )}

      <div className="chat-composer">
        <PromptInput onSubmit={({ text }) => send(text)}>
          <PromptInputTextarea
            ref={textarea}
            aria-label="Ask a question about Mrigendra"
            placeholder="Ask about projects, skills, or roles…"
            value={input}
            maxLength={MAX_INPUT_CHARS}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-10 text-xs"
          />
          <PromptInputFooter className="justify-between pb-2">
            <span className="text-[10px] text-muted-foreground pl-2">
              {input.length}/{MAX_INPUT_CHARS}
            </span>
            <PromptInputSubmit
              disabled={busy || !input.trim()}
              status={busy ? "submitted" : "ready"}
              aria-label="Send question"
            >
              <ArrowUp className="size-4" />
            </PromptInputSubmit>
          </PromptInputFooter>
        </PromptInput>
      </div>
      <div className="chat-footer">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="size-3 text-primary" />
          VERIFIED PROFILE · 30M SESSION TTL
        </span>
        <span>POWERED BY GEMINI</span>
      </div>
    </section>
  );
}
