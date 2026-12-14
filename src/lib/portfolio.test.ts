import { describe, expect, it } from "vitest";
import {
  getFallbackAnswer,
  profile,
  projects,
  skillCategories,
  tableauWorkbooks,
} from "./portfolio";

describe("Portfolio facts", () => {
  it("uses accurate identity, education, and contact links", () => {
    expect(profile.email).toBe("mrigendra.baidhya@gmail.com");
    expect(profile.linkedin).toBe("https://www.linkedin.com/in/mrigendra-man-baidhya/");
    expect(profile.github).toBe("https://github.com/MrigendraMB");
    expect(profile.portfolioUrl).toBe("https://www.mrigendramb.com.np/");
    expect(profile.tableauProfile).toBe(
      "https://public.tableau.com/app/profile/mrigendra.man.baidhya7776/vizzes",
    );
    expect(profile.location).toBe("Kathmandu, Nepal");
    expect(profile.availability.industrialTraining).toContain("January - August 2027");
    expect(profile.education.industrialTraining).toContain("Jan - Aug 2027");
  });

  it("keeps the CV as a placeholder until supplied", () => {
    expect(profile.cvAvailable).toBe(false);
  });

  it("represents all four projects with accurate status and group attribution", () => {
    expect(projects).toHaveLength(4);
    const capstone = projects.find((p) => p.id === "attention");
    const rag = projects.find((p) => p.id === "rag");
    expect(capstone?.status).toBe("completed");
    expect(capstone?.contribution).toContain("Qwen");
    expect(capstone?.contribution.toLowerCase()).toContain("group");
    expect(rag?.status).toBe("in-progress");
    expect(rag?.statusLabel).toContain("~50%");
  });

  it("includes Tableau in Data Visualization skills and verified workbooks", () => {
    const viz = skillCategories.find((c) => c.id === "dataviz");
    expect(viz?.items.some((i) => i.name === "Tableau")).toBe(true);
    expect(tableauWorkbooks).toHaveLength(3);
  });

  it("grounds fallback answers accurately without claiming solo capstone or finished RAG", () => {
    const capstoneAnswer = getFallbackAnswer("Tell me about his capstone");
    expect(capstoneAnswer.text).toContain("group capstone");
    expect(capstoneAnswer.text).toContain("3.5B");

    const ragAnswer = getFallbackAnswer("What is the Nepal Labour Law RAG System?");
    expect(ragAnswer.text.toLowerCase()).toContain("in progress");
  });
});
