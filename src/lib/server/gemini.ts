import "@tanstack/react-start/server-only";

export type ChatTurn = {
  role: "user" | "model";
  text: string;
};

export class GeminiError extends Error {
  readonly status: number;
  readonly code: "missing_key" | "rate_limited" | "timeout" | "upstream_error";

  constructor(
    message: string,
    status: number,
    code: "missing_key" | "rate_limited" | "timeout" | "upstream_error",
  ) {
    super(message);
    this.name = "GeminiError";
    this.status = status;
    this.code = code;
  }
}

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const REQUEST_TIMEOUT_MS = 25_000;

export function getGeminiConfig(): { apiKey: string; model: string } {
  const apiKey = process.env["GEMINI_API_KEY"]?.trim();
  if (!apiKey) {
    throw new GeminiError(
      "AI service is not configured yet. Please add GEMINI_API_KEY on the server.",
      503,
      "missing_key",
    );
  }
  const model = process.env["GEMINI_MODEL"]?.trim() || DEFAULT_MODEL;
  return { apiKey, model };
}

type GeminiPayload = {
  systemInstruction: { parts: Array<{ text: string }> };
  contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>;
  generationConfig: {
    temperature: number;
    maxOutputTokens: number;
    thinkingConfig?: { thinkingLevel: "minimal" | "low" | "medium" | "high" };
  };
};

function buildPayload(
  model: string,
  systemPrompt: string,
  turns: ChatTurn[],
  maxOutputTokens = 550,
  temperature = 0.65,
): GeminiPayload {
  return {
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: turns.map((t) => ({
      role: t.role,
      parts: [{ text: t.text }],
    })),
    generationConfig: {
      temperature,
      maxOutputTokens,
      ...(model.startsWith("gemini-3") ? { thinkingConfig: { thinkingLevel: "minimal" } } : {}),
    },
  };
}

async function mapGeminiHttpError(response: Response, model: string): Promise<GeminiError> {
  let upstreamMessage = "";
  let upstreamStatus = "";
  try {
    const body = (await response.json()) as {
      error?: { message?: string; status?: string };
    };
    upstreamMessage = body.error?.message ?? "";
    upstreamStatus = body.error?.status ?? "";
  } catch {
    // Ignore unparseable error body
  }

  // Log safe diagnostic details server-side without ever logging the API key.
  console.error("[gemini] API request failed", {
    httpStatus: response.status,
    model,
    upstreamStatus: upstreamStatus || undefined,
    upstreamMessage: upstreamMessage.slice(0, 300) || undefined,
  });

  if (response.status === 429) {
    return new GeminiError(
      "The AI service reached its free-tier rate or quota limit. Please wait a moment and try again.",
      429,
      "rate_limited",
    );
  }
  if (response.status === 404) {
    return new GeminiError(
      `Configured Gemini model "${model}" was not found or is unavailable for this API key.`,
      502,
      "upstream_error",
    );
  }
  if (response.status === 401 || response.status === 403) {
    return new GeminiError(
      "Gemini API authentication failed. Please check GEMINI_API_KEY configuration.",
      502,
      "upstream_error",
    );
  }
  return new GeminiError(
    "Unable to generate a response right now. Please try again shortly.",
    502,
    "upstream_error",
  );
}

export async function* streamGeminiReply(options: {
  systemPrompt: string;
  turns: ChatTurn[];
  signal?: AbortSignal;
}): AsyncGenerator<string> {
  const { apiKey, model } = getGeminiConfig();
  const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;
  const timeoutSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const combinedSignal = options.signal
    ? AbortSignal.any([options.signal, timeoutSignal])
    : timeoutSignal;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(buildPayload(model, options.systemPrompt, options.turns, 550, 0.65)),
      signal: combinedSignal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new GeminiError("AI response timed out. Please try again.", 504, "timeout");
    }
    console.error("[gemini] network error during stream", {
      model,
      message: error instanceof Error ? error.message : String(error),
    });
    throw new GeminiError("Could not reach the AI service.", 502, "upstream_error");
  }

  if (!response.ok || !response.body) {
    throw await mapGeminiHttpError(response, model);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const raw = line.slice(5).trim();
        if (!raw || raw === "[DONE]") continue;
        try {
          const parsed = JSON.parse(raw) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          const parts = parsed.candidates?.[0]?.content?.parts ?? [];
          for (const part of parts) {
            if (typeof part.text === "string" && part.text.length > 0) {
              yield part.text;
            }
          }
        } catch {
          // Ignore malformed partial SSE frame
        }
      }
    }

    if (buffer.trim().startsWith("data:")) {
      const raw = buffer.trim().slice(5).trim();
      if (raw && raw !== "[DONE]") {
        try {
          const parsed = JSON.parse(raw) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          for (const part of parsed.candidates?.[0]?.content?.parts ?? []) {
            if (typeof part.text === "string" && part.text.length > 0) {
              yield part.text;
            }
          }
        } catch {
          // Ignore trailing incomplete frame
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export async function generateGeminiText(options: {
  systemPrompt: string;
  turns: ChatTurn[];
  maxOutputTokens?: number;
  temperature?: number;
}): Promise<string> {
  const { apiKey, model } = getGeminiConfig();
  const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(
        buildPayload(
          model,
          options.systemPrompt,
          options.turns,
          options.maxOutputTokens ?? 320,
          options.temperature ?? 0.2,
        ),
      ),
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new GeminiError("Summary generation timed out.", 504, "timeout");
    }
    throw new GeminiError("Could not reach the AI service.", 502, "upstream_error");
  }

  if (!response.ok) {
    throw await mapGeminiHttpError(response, model);
  }

  const parsed = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return (
    parsed.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim() ?? ""
  );
}
