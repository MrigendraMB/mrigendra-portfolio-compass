import { describe, expect, it } from "vitest";
import { profile } from "./portfolio";
describe("Portfolio facts", () => {
  it("uses the supplied email address", () =>
    expect(profile.email).toBe("mrigendra.baidhya@gmail.com"));
  it("uses the supplied LinkedIn URL", () =>
    expect(profile.linkedin).toBe("https://www.linkedin.com/in/mrigendra-man-baidhya/"));
  it("keeps the CV as a placeholder until supplied", () => expect(profile.cvAvailable).toBe(false));
  it("does not expose a personal website link", () => expect("website" in profile).toBe(false));
});
