import { useEffect, useRef, useState } from "react";
import type { UIMessage } from "ai";
import { ArrowUp, ArrowUpRight, RotateCcw } from "lucide-react";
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
import { getFallbackAnswer } from "@/lib/portfolio";
const prompts = [
  "Summarize his AI/ML projects",
  "What did he build for his capstone?",
  "Is he ready for Python/ML intern roles?",
];
type PortfolioMessage = UIMessage & { sources?: string[] };
export function Assistant({ focusOnMount = false }: { focusOnMount?: boolean }) {
  const [messages, setMessages] = useState<PortfolioMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (focusOnMount) textarea.current?.focus();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [focusOnMount]);
  function send(text: string) {
    if (!text.trim() || busy) return;
    setMessages((old) => [
      ...old,
      { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text }] },
    ]);
    setBusy(true);
    setInput("");
    textarea.current?.focus();
    // Demo delay only. Replace with /api/chat when the live RAG endpoint is ready.
    timer.current = setTimeout(() => {
      const answer = getFallbackAnswer(text);
      setMessages((old) => [
        ...old,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          parts: [{ type: "text", text: answer.text }],
          sources: answer.sources,
        },
      ]);
      setBusy(false);
      textarea.current?.focus();
    }, 650);
  }
  return (
    <section className="chat-card" id="ask-ai" aria-label="Ask about Mrigendra">
      <div className="chat-heading">
        <div className="flex items-center gap-3">
          <span className="agent-mark">m/</span>
          <div>
            <h2 className="chat-title">Ask about Mrigendra</h2>
            <p className="chat-label">PORTFOLIO ASSISTANT</p>
          </div>
        </div>
        {messages.length > 0 ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Clear conversation"
            title="Clear conversation"
            disabled={busy}
            onClick={() => {
              setMessages([]);
              textarea.current?.focus();
            }}
          >
            <RotateCcw />
          </Button>
        ) : (
          <span className="eyebrow">
            <span className="status-dot" />
            DEMO
          </span>
        )}
      </div>
      {messages.length === 0 ? (
        <>
          <p className="chat-welcome">
            A little context, straight from my portfolio.
            <br />
            What would you like to know?
          </p>
          <div className="quick-prompts">
            {prompts.map((prompt) => (
              <Button
                key={prompt}
                variant="outline"
                className="chat-prompt"
                onClick={() => send(prompt)}
              >
                {prompt}
                <ArrowUpRight className="size-3" />
              </Button>
            ))}
          </div>
        </>
      ) : (
        <Conversation className="h-64">
          <ConversationContent className="gap-5 p-4">
            {messages.map((message) => (
              <Message key={message.id} from={message.role}>
                <MessageContent>
                  {message.parts.map((part, i) =>
                    part.type === "text" ? (
                      <MessageResponse key={i}>{part.text}</MessageResponse>
                    ) : null,
                  )}
                  {message.sources && (
                    <div className="flex flex-wrap gap-1.5">
                      {message.sources.map((source) => (
                        <span className="stack-tag" key={source}>
                          ↳ {source}
                        </span>
                      ))}
                    </div>
                  )}
                </MessageContent>
              </Message>
            ))}
            {busy && <Shimmer className="text-xs">Checking the portfolio…</Shimmer>}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
      )}
      <div className="chat-composer">
        <PromptInput onSubmit={({ text }) => send(text)}>
          <PromptInputTextarea
            ref={textarea}
            aria-label="Ask a question about Mrigendra"
            placeholder="Ask a question…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-10 text-xs"
          />
          <PromptInputFooter className="justify-end pb-2">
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
        <span>CURATED PORTFOLIO · DEMO ANSWERS</span>
        <span>NO HISTORY SAVED</span>
      </div>
    </section>
  );
}
