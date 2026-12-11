import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PortfolioLayout, AskButton, CVButton, SocialLinks } from "@/components/portfolio/layout";
import { ProjectCards } from "@/components/portfolio/projects";
import { Assistant } from "@/components/portfolio/assistant";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mrigendra Man Baidhya - Software & AI/ML Developer" },
      {
        name: "description",
        content:
          "Meet Mrigendra Man Baidhya, a final-year AI-specialized computer science student in Patan, Nepal. Explore his computer vision, Python and ML projects.",
      },
      { property: "og:title", content: "Mrigendra Man Baidhya - Software & AI/ML Developer" },
      {
        property: "og:description",
        content:
          "Practical software, computer vision, Python and ML projects. Available for job opportunities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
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
            AVAILABLE FOR JOBS
          </div>
          <p className="hero-greeting">Hi, I’m</p>
          <h1 className="hero-name">
            Mrigendra
            <br />
            Man Baidhya<span className="brand-dot">.</span>
          </h1>
          <h2 className="hero-role">Software & AI/ML Developer</h2>
          <p className="hero-description">
            I build practical applications with Python, computer vision, and machine learning.
            <br className="hidden lg:block" /> Final-year Computer Science student in Nepal focused
            on turning ideas into working software.
          </p>
          <SocialLinks />
          <div className="hero-actions">
            <AskButton />
            <CVButton />
          </div>
          <div className="stats-strip">
            <div className="stat">
              <strong>BSc (Hons) CS</strong>
              <span>AI Specialization</span>
            </div>
            <div className="stat">
              <strong>3 Core Projects</strong>
              <span>CV, Python & ML</span>
            </div>
            <div className="stat">
              <strong className="flex items-center gap-1.5">Available Now</strong>
              <span>Job Ready</span>
            </div>
          </div>
        </div>
        <div>
          <div className="portrait-frame">
            <img src="/images/mrigendra-portrait.png" alt="Mrigendra Man Baidhya" />
            <div className="portrait-caption">
              <MapPin className="size-3 text-primary" />
              Patan, Nepal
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
              All projects
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
        <ProjectCards />
      </section>
      <section className="bottom-band">
        <div>
          <div className="eyebrow mb-3">GET IN TOUCH</div>
          <h2>Interested in working together?</h2>
          <p>Hiring for a Software or AI/ML developer role? Let’s talk.</p>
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
