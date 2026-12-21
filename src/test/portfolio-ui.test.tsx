import { StrictMode } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Assistant, generateSecureUuidV4 } from "@/components/portfolio/assistant";
import { CVButton } from "@/components/portfolio/layout";
import { ProjectCards } from "@/components/portfolio/projects";
import { TableauShowcase } from "@/components/portfolio/visualizations";
import { ContactForm } from "@/routes/contact";

function createSseResponse(chunks: string[]) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "delta", text: chunk })}\n\n`),
        );
      }
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
      controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: { "content-type": "text/event-stream; charset=utf-8" },
  });
}

describe("Portfolio UI interactions", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    delete window.turnstile;
    window.sessionStorage.clear();
  });

  it("streams responses from /api/chat, preserves sessionId, and resets cleanly", async () => {
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      const method = init?.method ?? "GET";
      if (url === "/api/chat" && method === "GET") {
        return new Response(JSON.stringify({ geminiConfigured: true, turnstileRequired: false }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      if (url === "/api/chat" && method === "POST") {
        return createSseResponse(["I'm Mrigendra, ", "a BCS student in Kathmandu."]);
      }
      if (url === "/api/chat" && method === "DELETE") {
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      return new Response("Not found", { status: 404 });
    });

    render(<Assistant />);

    expect(screen.getByRole("heading", { name: /Ask Mrigendra's Assistant/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Tell me about Mrigendra\./i }));

    await waitFor(() => {
      expect(screen.getByText(/I'm Mrigendra, a BCS student in Kathmandu\./i)).toBeInTheDocument();
    });

    const postCall = fetchMock.mock.calls.find((c) => c[1]?.method === "POST");
    expect(postCall).toBeDefined();
    const sentBody = JSON.parse(String(postCall?.[1]?.body ?? "{}")) as {
      sessionId?: string;
      message?: string;
    };
    expect(sentBody.message).toBe("Tell me about Mrigendra.");
    expect(sentBody.sessionId).toMatch(/^[0-9a-f-]{36}$/i);

    fireEvent.click(screen.getByRole("button", { name: "New conversation" }));
    await waitFor(() => {
      expect(
        screen.getByText(/Ask about my projects, skills, Tableau work, education/i),
      ).toBeInTheDocument();
    });
  });

  it("recovers cleanly from API errors without getting stuck in loading state", async () => {
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");
    vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) => {
      if ((init?.method ?? "GET") === "GET") {
        return new Response(JSON.stringify({ geminiConfigured: true, turnstileRequired: false }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "Rate limit exceeded." }), {
        status: 429,
        headers: { "content-type": "application/json" },
      });
    });

    render(<Assistant />);
    fireEvent.click(screen.getByRole("button", { name: /What projects has he worked on\?/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Rate limit exceeded.");
    });

    expect(screen.getByRole("button", { name: "Send question" })).toBeDisabled();
    const textarea = screen.getByLabelText("Ask a question about Mrigendra");
    fireEvent.change(textarea, { target: { value: "Follow up question" } });
    expect(screen.getByRole("button", { name: "Send question" })).not.toBeDisabled();
  });

  it("issues fresh single-use Turnstile tokens across consecutive messages under StrictMode without manual challenges", async () => {
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");

    let tokenSeq = 0;
    let renderCount = 0;
    let latestOpts: Parameters<NonNullable<typeof window.turnstile>["render"]>[1] | undefined;

    const resetSpy = vi.fn();
    const removeSpy = vi.fn();
    const executeSpy = vi.fn(() => {
      tokenSeq += 1;
      const nextToken = `fresh-token-${tokenSeq}`;
      queueMicrotask(() => latestOpts?.callback(nextToken));
    });

    window.turnstile = {
      render: (_el, opts) => {
        renderCount += 1;
        latestOpts = opts;
        return `widget-${renderCount}`;
      },
      execute: executeSpy,
      reset: resetSpy,
      remove: removeSpy,
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) => {
      if ((init?.method ?? "GET") === "GET") {
        return new Response(JSON.stringify({ geminiConfigured: true, turnstileRequired: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      const parsed = JSON.parse(String(init?.body ?? "{}")) as { message?: string };
      return createSseResponse([`Reply to: ${parsed.message}`]);
    });

    const { unmount } = render(
      <StrictMode>
        <Assistant />
      </StrictMode>,
    );

    await waitFor(() => expect(latestOpts).toBeDefined());
    expect(latestOpts?.appearance).toBe("interaction-only");
    expect(latestOpts?.execution).toBe("execute");
    // StrictMode's active guard prevents duplicate widget renders on mount.
    expect(renderCount).toBe(1);

    // Message 1: automatic token acquisition without manual checkbox interaction
    fireEvent.click(screen.getByRole("button", { name: /Tell me about Mrigendra\./i }));
    await waitFor(() => {
      expect(screen.getByText(/Reply to: Tell me about Mrigendra\./i)).toBeInTheDocument();
    });

    // Message 2: automatically resets and obtains a second distinct token
    const textarea = screen.getByLabelText("Ask a question about Mrigendra");
    fireEvent.change(textarea, { target: { value: "What are his Tableau dashboards?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send question" }));

    await waitFor(() => {
      expect(screen.getByText(/Reply to: What are his Tableau dashboards\?/i)).toBeInTheDocument();
    });

    const postCalls = fetchMock.mock.calls.filter((c) => c[1]?.method === "POST");
    expect(postCalls).toHaveLength(2);
    const token1 = (
      JSON.parse(String(postCalls[0]?.[1]?.body ?? "{}")) as { turnstileToken?: string }
    ).turnstileToken;
    const token2 = (
      JSON.parse(String(postCalls[1]?.[1]?.body ?? "{}")) as { turnstileToken?: string }
    ).turnstileToken;
    expect(token1).toBe("fresh-token-1");
    expect(token2).toBe("fresh-token-2");
    expect(executeSpy).toHaveBeenCalledTimes(3);
    expect(resetSpy).toHaveBeenCalled();
    expect(
      screen.queryByText(/Quick security check required before sending your message/i),
    ).not.toBeInTheDocument();

    unmount();
    expect(removeSpy).toHaveBeenCalledTimes(1);
  });

  it("shows interactive prompt only when required and handles Turnstile errors gracefully", async () => {
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
    let latestOpts: Parameters<NonNullable<typeof window.turnstile>["render"]>[1] | undefined;

    window.turnstile = {
      render: (_el, opts) => {
        latestOpts = opts;
        return "widget-interactive";
      },
      execute: () => {
        latestOpts?.["before-interactive-callback"]?.();
      },
      reset: vi.fn(),
      remove: vi.fn(),
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) => {
      if ((init?.method ?? "GET") === "GET") {
        return new Response(JSON.stringify({ geminiConfigured: true, turnstileRequired: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      return createSseResponse(["Completed after interactive check."]);
    });

    render(<Assistant />);
    await waitFor(() => expect(latestOpts).toBeDefined());

    fireEvent.click(screen.getByRole("button", { name: /Tell me about Mrigendra\./i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Quick security check required before sending your message:/i),
      ).toBeInTheDocument();
    });

    // Simulate Turnstile 110200 domain error during an active send (user bubble must remain visible + Retry available).
    act(() => {
      latestOpts?.["error-callback"]?.("110200");
    });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/110200.*localhost/i);
    });
    expect(screen.getByText("Tell me about Mrigendra.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(fetchMock.mock.calls.filter((c) => c[1]?.method === "POST")).toHaveLength(0);
  });

  it("renders user message optimistically before Turnstile resolves and retries without duplicating", async () => {
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
    let latestOpts: Parameters<NonNullable<typeof window.turnstile>["render"]>[1] | undefined;
    let execCount = 0;

    window.turnstile = {
      render: (_el, opts) => {
        latestOpts = opts;
        return "widget-opt";
      },
      execute: () => {
        execCount += 1;
        // On mount pre-warm (execCount === 1), leave token unresolved to simulate slow Turnstile.
      },
      reset: vi.fn(),
      remove: vi.fn(),
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) => {
      if ((init?.method ?? "GET") === "GET") {
        return new Response(JSON.stringify({ geminiConfigured: true, turnstileRequired: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      return createSseResponse(["Retried reply ok."]);
    });

    render(<Assistant />);
    await waitFor(() => expect(latestOpts).toBeDefined());

    fireEvent.click(screen.getByRole("button", { name: /Tell me about Mrigendra\./i }));

    // Immediately visible BEFORE Turnstile resolves:
    expect(screen.getByText("Tell me about Mrigendra.")).toBeInTheDocument();
    expect(screen.getByText(/Thinking/i)).toBeInTheDocument();
    // Reuses the in-flight pre-warm execution instead of restarting execute():
    expect(execCount).toBe(1);
    await act(async () => {});

    // Fail the pending verification, then click Retry and resolve token.
    act(() => {
      latestOpts?.["timeout-callback"]?.();
    });
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(execCount).toBe(2));
    act(() => {
      latestOpts?.callback("retry-token-1");
    });

    await waitFor(() => {
      expect(screen.getByText(/Retried reply ok\./i)).toBeInTheDocument();
    });
    // User message appears only once (not duplicated on Retry).
    expect(screen.getAllByText("Tell me about Mrigendra.")).toHaveLength(1);
    expect(fetchMock.mock.calls.filter((c) => c[1]?.method === "POST")).toHaveLength(1);
  });

  it("refreshes expired pre-warmed Turnstile tokens automatically in the background", async () => {
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
    let latestOpts: Parameters<NonNullable<typeof window.turnstile>["render"]>[1] | undefined;
    let tokenSeq = 0;

    const resetSpy = vi.fn();
    const executeSpy = vi.fn(() => {
      tokenSeq += 1;
      latestOpts?.callback(`bg-token-${tokenSeq}`);
    });

    window.turnstile = {
      render: (_el, opts) => {
        latestOpts = opts;
        return "widget-exp";
      },
      execute: executeSpy,
      reset: resetSpy,
      remove: vi.fn(),
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) => {
      if ((init?.method ?? "GET") === "GET") {
        return new Response(JSON.stringify({ geminiConfigured: true, turnstileRequired: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      return createSseResponse(["Fresh after expiry."]);
    });

    render(<Assistant />);
    await waitFor(() => expect(executeSpy).toHaveBeenCalledTimes(1));

    // Simulate pre-warmed token expiring while user is idle on the page.
    act(() => {
      latestOpts?.["expired-callback"]?.();
    });

    expect(resetSpy).toHaveBeenCalledTimes(1);
    expect(executeSpy).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole("button", { name: /Tell me about Mrigendra\./i }));
    await waitFor(() => {
      expect(screen.getByText(/Fresh after expiry\./i)).toBeInTheDocument();
    });

    const postCall = fetchMock.mock.calls.find((c) => c[1]?.method === "POST");
    const body = JSON.parse(String(postCall?.[1]?.body ?? "{}")) as { turnstileToken?: string };
    expect(body.turnstileToken).toBe("bg-token-2");
  });

  it("falls back to crypto.getRandomValues for UUID v4 when crypto.randomUUID is unavailable", () => {
    const originalCrypto = globalThis.crypto;
    const mockCrypto = {
      getRandomValues: (arr: Uint8Array) => originalCrypto.getRandomValues(arr),
    } as Crypto;

    vi.stubGlobal("crypto", mockCrypto);
    try {
      const uuid = generateSecureUuidV4();
      expect(uuid).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
    } finally {
      vi.stubGlobal("crypto", originalCrypto);
    }
  });

  it("renders gracefully without crashing when neither randomUUID nor getRandomValues is available", async () => {
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");
    const originalCrypto = globalThis.crypto;
    vi.stubGlobal("crypto", {} as Crypto);

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ geminiConfigured: true, turnstileRequired: false }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    try {
      render(<Assistant />);
      expect(
        screen.getByRole("heading", { name: /Ask Mrigendra's Assistant/i }),
      ).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Tell me about Mrigendra\./i }));
      await waitFor(() => {
        expect(screen.getByRole("alert")).toHaveTextContent(
          /Secure session generation is unavailable/i,
        );
      });
      expect(fetchMock.mock.calls.filter((c) => c[1]?.method === "POST")).toHaveLength(0);
    } finally {
      vi.stubGlobal("crypto", originalCrypto);
    }
  });

  it("renders downloadable CV link, renders all 7 project cards, and renders Tableau showcase", () => {
    render(
      <>
        <CVButton />
        <ProjectCards />
        <TableauShowcase />
      </>,
    );

    const cvLink = screen.getByRole("link", { name: /Download CV/i });
    expect(cvLink).toHaveAttribute("href", "/cv.pdf");
    expect(cvLink).toHaveAttribute("download", "Mrigendra_Man_Baidhya_Resume.pdf");

    const cards = screen.getAllByRole("article");
    expect(cards[0]).toHaveTextContent("PugyoLink");
    expect(cards[0]).toHaveTextContent("Send it. It's there.");
    expect(cards[0]).toHaveTextContent("Completed");
    const liveDemoLink = screen.getByRole("link", { name: /Live Demo/i });
    expect(liveDemoLink).toHaveAttribute("href", "https://pugyolink-file-sharing.onrender.com");
    expect(liveDemoLink).toHaveAttribute("target", "_blank");
    expect(
      cards[0]?.querySelector('a[href="https://github.com/MrigendraMB/PugyoLink--File-Sharing"]'),
    ).toBeInTheDocument();

    expect(screen.getByText("Vision-Based Student Attention Analysis System")).toBeInTheDocument();
    expect(screen.getByText("Nepal Labour Law RAG System")).toBeInTheDocument();
    expect(screen.getByText("RentRasid — Bilingual Civic-Fintech Rental App")).toBeInTheDocument();
    expect(screen.getByText("Personal Portfolio v1 (Profile Vault Heist)")).toBeInTheDocument();
    expect(screen.getByText("Completed · Group Capstone")).toBeInTheDocument();
    expect(screen.getByText("In Progress · ~50% Complete")).toBeInTheDocument();
    expect(screen.getByText("LosAngeles Domestic Violance Analysis")).toBeInTheDocument();
    expect(screen.getByText("NYC Resturant Health Inspection")).toBeInTheDocument();
    expect(screen.getByText("Chicago Crashes analysis and visualization")).toBeInTheDocument();
  });

  it("handles ContactForm submission to Formspree with error and success states", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ errors: [{ message: "Formspree validation failed." }] }), {
          status: 422,
          headers: { "content-type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      );

    render(<ContactForm />);

    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Recruiter" } });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "recruiter@company.com" },
    });
    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Hello, we are hiring for a junior full-stack role." },
    });

    fireEvent.click(screen.getByRole("button", { name: /Send message/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Formspree validation failed.");
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Send message/i }));
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(/Your message has been sent\./i);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://formspree.io/f/xpprrwvz");
  });
});
