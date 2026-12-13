import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Assistant } from "@/components/portfolio/assistant";
import { CVButton } from "@/components/portfolio/layout";
import { ProjectCards } from "@/components/portfolio/projects";
import { TableauShowcase } from "@/components/portfolio/visualizations";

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
    vi.restoreAllMocks();
    window.sessionStorage.clear();
  });

  it("streams responses from /api/chat, preserves sessionId, and resets cleanly", async () => {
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

  it("opens CV dialog, renders all 4 project cards, and renders Tableau showcase", () => {
    render(
      <>
        <CVButton />
        <ProjectCards />
        <TableauShowcase />
      </>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Download CV/i }));
    expect(screen.getByText("CV coming soon")).toBeInTheDocument();

    expect(screen.getByText("Vision-Based Student Attention Analysis System")).toBeInTheDocument();
    expect(screen.getByText("Nepal Labour Law RAG System")).toBeInTheDocument();
    expect(screen.getByText("Completed · Group Capstone")).toBeInTheDocument();
    expect(screen.getByText("In Progress · ~50% Complete")).toBeInTheDocument();
    expect(screen.getByText("IDV_P")).toBeInTheDocument();
    expect(screen.getByText("Indv_mrigendra")).toBeInTheDocument();
    expect(screen.getByText("DV_GroupAssignment")).toBeInTheDocument();
  });
});
