import { describe, expect, it } from "vitest";
import { getFallbackAnswer, profile } from "./portfolio";
describe("Portfolio facts", () => {
  it("uses the supplied email address", () =>
    expect(profile.email).toBe("mrigendra.baidhya@gmail.com"));
  it("uses the supplied LinkedIn URL", () =>
    expect(profile.linkedin).toBe("https://www.linkedin.com/in/mrigendra-man-baidhya/"));
  it("keeps the CV as a placeholder until supplied", () => expect(profile.cvAvailable).toBe(false));
  it("grounds capstone answers in the supplied stack", () => {
    const answer = getFallbackAnswer("What did he build for his capstone?");
    expect(answer.text).toContain("Qwen 2.5 1.5B");
    expect(answer.sources).toContain("Project 01");
  });
});
