import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PortfolioLayout, AskButton, CVButton, SocialLinks } from "@/components/portfolio/layout";
import { ProjectCards } from "@/components/portfolio/projects";
import { TableauShowcase } from "@/components/portfolio/visualizations";
import { Assistant } from "@/components/portfolio/assistant";
import { profile } from "@/lib/portfolio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mrigendra Man Baidhya - Full-Stack & AI/ML Portfolio" },
      {
        name: "description",
        content:
          "I'm Mrigendra, a Computer Science student in Kathmandu, Nepal interested in full-stack development, AI/ML engineering, and Tableau data visualization.",
      },
      { property: "og:title", content: "Mrigendra Man Baidhya - Full-Stack & AI/ML Portfolio" },
      {
        property: "og:description",
        content:
          "Full-Stack Developer with AI Engineering capabilities. Open to internships, full-time, and remote opportunities.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.mrigendramb.com.np/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Mrigendra Man Baidhya - Software & AI/ML Portfolio" },
      {
        name: "twitter:description",
        content:
          "Full-Stack Developer with AI Engineering capabilities. Open to internships, full-time, and remote opportunities.",
      },
      { name: "twitter:url", content: "https://www.mrigendramb.com.np/" },
    ],
    links: [{ rel: "canonical", href: "https://www.mrigendramb.com.np/" }],
  }),
  component: Index,
});

function Index() {
  return (
    <PortfolioLayout>
      <section className="hero-grid">
        <div>
          <div className="eyebrow">
            <span className="status-dot" />
            OPEN TO INTERNSHIPS, FULL-TIME &amp; REMOTE
          </div>
          <p className="hero-greeting">Hi, I’m</p>
          <h1 className="hero-name">
            Mrigendra
            <br />
            Man Baidhya<span className="brand-dot">.</span>
          </h1>
          <h2 className="hero-role">{profile.role}</h2>
          <p className="hero-description">
            {profile.intro} Based in {profile.location}, building full-stack web apps, practical
            AI/RAG projects, and Tableau data visualizations.
          </p>
          <SocialLinks />
          <div className="hero-actions">
            <AskButton />
            <CVButton />
          </div>
          <div className="stats-strip">
            <div className="stat">
              <strong>BCS (IIMS / Taylor&apos;s)</strong>
              <span>Academic Modules Complete</span>
            </div>
            <div className="stat">
              <strong>Full-Stack &amp; AI</strong>
              <span>RAG, Local LLMs &amp; Tableau</span>
            </div>
            <div className="stat">
              <strong>Available</strong>
              <span>Internships, Full-Time &amp; Remote</span>
            </div>
          </div>
        </div>
        <div>
          <div className="portrait-frame">
            <img src="/images/mrigendra-portrait.png" alt="Mrigendra Man Baidhya" />
            <div className="portrait-caption">
              <MapPin className="size-3 text-primary" />
              {profile.location}
            </div>
          </div>
          <Assistant />
        </div>
      </section>
      <section>
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <span className="text-primary">01 /</span> SELECTED WORK
            </div>
            <h2 className="section-title">Selected projects.</h2>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/projects">
              All projects &amp; charts
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
        <ProjectCards />
      </section>
      <TableauShowcase />
      <section className="bottom-band">
        <div>
          <div className="eyebrow mb-3">GET IN TOUCH</div>
          <h2>Open to software, AI/ML, and general IT roles.</h2>
          <p>
            Looking for an adaptable, fast-learning teammate for an internship, full-time, or remote
            role? Let&apos;s connect.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/contact">
            Get in touch
            <ArrowRight />
          </Link>
        </Button>
      </section>
    </PortfolioLayout>
  );
}
