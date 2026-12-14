import { createFileRoute } from "@tanstack/react-router";
import { PortfolioLayout } from "@/components/portfolio/layout";
import { ProjectCards } from "@/components/portfolio/projects";
import { PortfolioOverviewCharts, TableauShowcase } from "@/components/portfolio/visualizations";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Projects & Data Visualization - Mrigendra Man Baidhya" },
      {
        name: "description",
        content:
          "Explore completed group capstone work, the ongoing Nepal Labour Law RAG system, this portfolio project, and Tableau Public visualizations by Mrigendra Man Baidhya.",
      },
      {
        property: "og:title",
        content: "Projects & Data Visualization - Mrigendra Man Baidhya",
      },
      {
        property: "og:description",
        content: "Projects, honest status tracking, and Tableau Public dashboards.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.mrigendramb.com.np/projects" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "Projects & Data Visualization - Mrigendra Man Baidhya",
      },
      {
        name: "twitter:description",
        content: "Projects, honest status tracking, and Tableau Public dashboards.",
      },
      { name: "twitter:url", content: "https://www.mrigendramb.com.np/projects" },
    ],
    links: [{ rel: "canonical", href: "https://www.mrigendramb.com.np/projects" }],
  }),
  component: Projects,
});

function Projects() {
  return (
    <PortfolioLayout>
      <div className="page-intro">
        <div className="eyebrow">
          <span className="text-primary">01 /</span> PROJECTS &amp; VISUALIZATIONS
        </div>
        <h1>
          Projects &amp;
          <br />
          visualizations<span className="brand-dot">.</span>
        </h1>
        <p>
          An honest breakdown of my academic and self-directed work across local LLM integration,
          retrieval-augmented generation, full-stack web development, and Tableau dashboards, with
          completed and ongoing builds clearly separated.
        </p>
      </div>
      <ProjectCards />
      <PortfolioOverviewCharts />
      <TableauShowcase />
    </PortfolioLayout>
  );
}
