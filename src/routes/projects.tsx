import { createFileRoute } from "@tanstack/react-router";
import { PortfolioLayout } from "@/components/portfolio/layout";
import { ProjectCards } from "@/components/portfolio/projects";
export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Projects - Mrigendra Man Baidhya" },
      {
        name: "description",
        content:
          "Explore student attention analysis, facial recognition attendance and machine learning projects by Mrigendra Man Baidhya.",
      },
      { property: "og:title", content: "Projects - Mrigendra Man Baidhya" },
      {
        property: "og:description",
        content: "Computer vision, Python automation and practical machine learning.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Projects,
});
function Projects() {
  return (
    <PortfolioLayout>
      <div className="page-intro">
        <div className="eyebrow">
          <span className="text-primary">01 /</span> SELECTED WORK
        </div>
        <h1>
          Ideas, built into
          <br />
          something real<span className="brand-dot">.</span>
        </h1>
        <p>
          A collection of student projects in computer vision, machine learning and Python.
          Practical problems, working implementations, and plenty learned along the way.
        </p>
      </div>
      <ProjectCards />
    </PortfolioLayout>
  );
}
