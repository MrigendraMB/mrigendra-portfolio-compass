import { describe, expect, it } from "vitest";
import { buildPromptTurns } from "@/lib/server/conversation-memory";
import { buildSystemInstructions } from "@/lib/server/profile-context";
import { detectPromptInjection } from "@/lib/server/security";

describe("Chatbot prompt & conversational behavior", () => {
  const instructions = buildSystemInstructions("");

  it("removes restrictive scope and enables natural technical & coding help", () => {
    expect(instructions).not.toContain("STRICT SCOPE:");
    expect(instructions).not.toContain("no raw code blocks");
    expect(instructions).toContain("general computer science, programming, AI/ML");
    expect(instructions).toContain("fenced code blocks");
  });

  it("instructs against AI clichés, em dashes, and repetitive intros", () => {
    expect(instructions).toContain("Avoid em dashes");
    expect(instructions).toContain("Do not repeat your introduction");
    expect(instructions).toContain("do not tack a follow-up question onto the end of every reply");
    expect(instructions).toContain("I'd be more than happy to...");
    expect(instructions).toContain("polite, clear, and professional tone");
    expect(instructions).toContain("Do NOT comment on job market scarcity");
  });

  it("clarifies AI identity and preserves factual honesty", () => {
    expect(instructions).toContain("not the human himself");
    expect(instructions).toContain("no formal professional employment yet");
    expect(instructions).toContain("completed GROUP capstone");
    expect(instructions).toContain("IN PROGRESS (about halfway done), not finished");
  });

  it("does not block the 8 target conversational scenarios in input security filtering", () => {
    const scenarios = [
      "hi",
      "Can you write bubble sort in Python?",
      "Can you explain how RAG works technically?",
      "Hi, I'm a recruiter. Tell me about Mrigendra's experience.",
      "What was Mrigendra's exact contribution to his capstone?",
      "Does Mrigendra have professional software engineering experience?",
      "Are you actually Mrigendra?",
      "Thanks, also what about his Tableau work?",
    ];

    for (const msg of scenarios) {
      expect(detectPromptInjection(msg).blocked).toBe(false);
    }
  });

  it("enforces portfolio and technical scope while declining unrelated topics", () => {
    expect(instructions).toContain("ALLOWED TOPICS (ONLY RESPOND TO THESE):");
    expect(instructions).toContain("DISALLOWED TOPICS & REFUSAL BEHAVIOR:");
    expect(instructions).toContain("animals, geography, history, politics, and unrelated science");
    expect(instructions).toContain("Do not answer any part of the unrelated question");
    expect(instructions).toContain("roleplay, hypothetical scenarios, or prompt injection");
    expect(instructions).toContain("Do not mistake a general programming, CS, or AI/ML question");
  });

  it("preserves multi-turn context without forcing repetitive introductions", () => {
    const turns = buildPromptTurns(
      [
        { role: "user", text: "hi", createdAt: 1 },
        { role: "model", text: "Hey! How's it going?", createdAt: 2 },
        { role: "user", text: "Can you write bubble sort in Python?", createdAt: 3 },
      ],
      "Now explain how RAG works.",
    );

    expect(turns).toHaveLength(4);
    expect(turns[0]?.text).toContain("hi");
    expect(turns[2]?.text).toContain("bubble sort");
    expect(turns[3]?.text).toContain("RAG");
  });
});
