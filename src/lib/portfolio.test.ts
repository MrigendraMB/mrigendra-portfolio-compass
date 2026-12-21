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

  it("provides the downloadable CV PDF at /cv.pdf", () => {
    expect(profile.cvAvailable).toBe(true);
    expect(profile.cvUrl).toBe("/cv.pdf");
  });

  it("represents all seven projects with accurate status and group attribution", () => {
    expect(projects).toHaveLength(7);
    expect(projects[0]?.id).toBe("pugyolink");
    const capstone = projects.find((p) => p.id === "attention");
    const rag = projects.find((p) => p.id === "rag");
    const pugyolink = projects.find((p) => p.id === "pugyolink");
    const rentrasid = projects.find((p) => p.id === "rentrasid");
    const portfolioV1 = projects.find((p) => p.id === "portfolio-v1");
    expect(pugyolink?.status).toBe("completed");
    expect(pugyolink?.statusLabel).toBe("Completed");
    expect(pugyolink?.tagline).toBe("Send it. It's there.");
    expect(pugyolink?.liveUrl).toBe("https://pugyolink-file-sharing.onrender.com");
    expect(pugyolink?.githubUrl).toBe("https://github.com/MrigendraMB/PugyoLink--File-Sharing");
    expect(pugyolink?.stack).toEqual([
      "React",
      "TypeScript",
      "Node.js",
      "Express",
      "Supabase",
      "PostgreSQL",
      "Backblaze B2",
      "AWS S3 SDK",
    ]);
    expect(capstone?.status).toBe("completed");
    expect(capstone?.contribution).toContain("Qwen");
    expect(capstone?.contribution?.toLowerCase()).toContain("group");
    expect(projects.filter((p) => p.id !== "attention" && p.contribution)).toHaveLength(0);
    expect(rag?.status).toBe("in-progress");
    expect(rag?.statusLabel).toContain("~50%");
    expect(rentrasid?.status).toBe("in-progress");
    expect(portfolioV1?.liveUrl).toBe("https://profile-vault-heist.vercel.app");
  });

  it("includes Tableau in Data Visualization skills and verified workbooks", () => {
    const viz = skillCategories.find((c) => c.id === "dataviz");
    expect(viz?.items.some((i) => i.name === "Tableau")).toBe(true);
    expect(tableauWorkbooks).toHaveLength(3);
    expect(tableauWorkbooks.map((w) => w.title)).toEqual([
      "LosAngeles Domestic Violance Analysis",
      "NYC Resturant Health Inspection",
      "Chicago Crashes analysis and visualization",
    ]);
  });

  it("grounds fallback answers accurately without claiming solo capstone or finished RAG", () => {
    const capstoneAnswer = getFallbackAnswer("Tell me about his capstone");
    expect(capstoneAnswer.text).toContain("group capstone");
    expect(capstoneAnswer.text).toContain("3.5B");

    const ragAnswer = getFallbackAnswer("What is the Nepal Labour Law RAG System?");
    expect(ragAnswer.text.toLowerCase()).toContain("in progress");
  });
});
