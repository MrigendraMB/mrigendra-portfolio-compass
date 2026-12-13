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

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: "dark" | "light" | "auto";
      size?: "normal" | "compact" | "flexible";
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    },
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") {
    return "00000000-0000-4000-8000-000000000000";
  }
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[0-9a-f-]{36}$/i.test(existing)) {
      return existing;
    }
    const created = crypto.randomUUID();
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
}

function rotateSessionId(): string {
  const next = crypto.randomUUID();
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

export function Assistant({ focusOnMount = false }: { focusOnMount?: boolean }) {
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>(() => getOrCreateSessionId());
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>(undefined);
  const [serverTurnstileRequired, setServerTurnstileRequired] = useState(false);

  const textarea = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetId = useRef<string | null>(null);

  const siteKey = import.meta.env["VITE_TURNSTILE_SITE_KEY"]?.trim();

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
        turnstileWidgetId.current = window.turnstile.render(turnstileContainerRef.current, {
          sitekey: siteKey,
          theme: "dark",
          size: "flexible",
          callback: (token) => {
            if (active) {
              setTurnstileToken(token);
              setErrorMsg(null);
            }
          },
          "expired-callback": () => {
            if (active) setTurnstileToken(undefined);
          },
          "error-callback": () => {
            if (active) {
              setTurnstileToken(undefined);
              setErrorMsg("Human verification failed to load. Please refresh and try again.");
            }
          },
        });
      })
      .catch(() => {
        if (active) {
          setErrorMsg("Could not load Turnstile verification. Check your network connection.");
        }
      });

    return () => {
      active = false;
      if (turnstileWidgetId.current && window.turnstile) {
        try {
          window.turnstile.remove(turnstileWidgetId.current);
        } catch {
          // Ignore cleanup failure
        }
        turnstileWidgetId.current = null;
      }
    };
  }, [siteKey]);

  const resetTurnstile = useCallback(() => {
    setTurnstileToken(undefined);
    if (turnstileWidgetId.current && window.turnstile) {
      try {
        window.turnstile.reset(turnstileWidgetId.current);
      } catch {
        // Ignore reset failure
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
    textarea.current?.focus();

    try {
      await fetch("/api/chat", {
        method: "DELETE",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId: oldSessionId }),
      });
    } catch {
      // Local reset remains complete even if network fails
    }
  }

  async function send(rawText: string) {
    const text = rawText.trim();
    if (!text || busy) return;

    if (text.length > MAX_INPUT_CHARS) {
      setErrorMsg(`Please keep messages under ${MAX_INPUT_CHARS} characters.`);
      return;
    }

    if ((siteKey || serverTurnstileRequired) && !turnstileToken) {
      setErrorMsg("Please complete the human verification check below before sending.");
      return;
    }

    setErrorMsg(null);
    const userMessageId = crypto.randomUUID();
    const assistantMessageId = crypto.randomUUID();

    setMessages((old) => [
      ...old,
      { id: userMessageId, role: "user", parts: [{ type: "text", text }] },
    ]);
    setInput("");
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/chat", {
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

      if (!response.ok) {
        let errText = "Could not reach the assistant. Please try again.";
        try {
          const data = (await response.json()) as { error?: string };
          if (data.error) errText = data.error;
        } catch {
          // Use generic message
        }
        setErrorMsg(errText);
        return;
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.includes("text/event-stream") || !response.body) {
        const data = (await response.json()) as { reply?: string; error?: string };
        if (data.error) {
          setErrorMsg(data.error);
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

      // Stream progressive SSE deltas
      setMessages((old) => [
        ...old,
        { id: assistantMessageId, role: "assistant", parts: [{ type: "text", text: "" }] },
      ]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const event of events) {
          const line = event.split(/\r?\n/).find((l) => l.startsWith("data:"));
          if (!line) continue;
          const raw = line.slice(5).trim();
          if (!raw) continue;

          try {
            const payload = JSON.parse(raw) as {
              type?: string;
              text?: string;
              error?: string;
            };
            if (payload.type === "delta" && typeof payload.text === "string") {
              accumulated += payload.text;
              setMessages((old) =>
                old.map((m) =>
                  m.id === assistantMessageId
                    ? { ...m, parts: [{ type: "text", text: accumulated }] }
                    : m,
                ),
              );
            } else if (payload.type === "error") {
              setErrorMsg(payload.error ?? "The stream was interrupted. Please try again.");
              if (!accumulated.trim()) {
                setMessages((old) => old.filter((m) => m.id !== assistantMessageId));
              }
            }
          } catch {
            // Ignore malformed SSE frame
          }
        }
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setErrorMsg("Connection interrupted. Please try sending your message again.");
      }
    } finally {
      abortRef.current = null;
      setBusy(false);
      if (siteKey) resetTurnstile();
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
          <span>{errorMsg}</span>
        </div>
      )}

      {siteKey && (
        <div className="chat-turnstile">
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
