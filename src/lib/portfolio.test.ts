import { describe, expect, it } from "vitest";
import { getFallbackAnswer, profile, projects } from "./portfolio";
describe("Portfolio facts", () => {
  it("uses the supplied email address", () =>
    expect(profile.email).toBe("mrigendra.baidhya@gmail.com"));
  it("uses the supplied LinkedIn URL", () =>
    expect(profile.linkedin).toBe("https://www.linkedin.com/in/mrigendra-man-baidhya/"));
  it("omits the personal website link", () => expect("website" in profile).toBe(false));
  it("keeps the CV as a placeholder until supplied", () => expect(profile.cvAvailable).toBe(false));
  it("lists all three core projects", () => expect(projects).toHaveLength(3));
  it("grounds capstone answers in the supplied stack", () => {
    const answer = getFallbackAnswer("What did he build for his capstone?");
    expect(answer.text).toContain("Qwen 2.5 1.5B");
    expect(answer.sources).toContain("Project 01");
  });
  it("answers job readiness questions without intern wording", () => {
    const answer = getFallbackAnswer("Is he ready for Python/ML job roles?");
    expect(answer.text.toLowerCase()).toContain("roles");
    expect(answer.text.toLowerCase()).not.toContain("intern");
  });
});
