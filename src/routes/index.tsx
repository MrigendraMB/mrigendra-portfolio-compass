import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PortfolioLayout, AskButton, CVButton, SocialLinks } from "@/components/portfolio/layout";
import { ProjectCards } from "@/components/portfolio/projects";
import { Assistant } from "@/components/portfolio/assistant";
import portrait from "@/assets/mrigendra-portrait.asset.json";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mrigendra Man Baidhya — AI/ML & Software Intern" },
      {
        name: "description",
        content:
          "Meet Mrigendra Man Baidhya, a final-year AI-specialized computer science student in Patan, Nepal. Explore his computer vision, Python and ML projects.",
      },
      { property: "og:title", content: "Mrigendra Man Baidhya — AI/ML & Software Intern" },
      {
        property: "og:description",
        content: "Practical AI, computer vision and Python projects. Available for internships.",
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
            AVAILABLE FOR INTERNSHIPS
          </div>
          <p className="hero-greeting">Hi, I’m</p>
          <h1 className="hero-name">
            Mrigendra
            <br />
            Man Baidhya<span className="brand-dot">.</span>
          </h1>
          <h2 className="hero-role">AI/ML & Software Intern</h2>
          <p className="hero-description">
            I build practical things with AI, computer vision, and Python.
            <br className="hidden lg:block" /> Final-year Computer Science student in Nepal, turning
            ideas into working applications—one project at a time.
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
              <strong>3+ Core Builds</strong>
              <span>RAG, CV & ML</span>
            </div>
            <div className="stat">
              <strong className="flex items-center gap-1.5">Available Now</strong>
              <span>Internship Ready</span>
            </div>
          </div>
        </div>
        <div>
          <div className="portrait-frame">
            {/* Replace this asset with your own /images/profile.jpg if desired. */}
            <img src={portrait.url} alt="Mrigendra Man Baidhya" />
            <div className="portrait-caption">
              <MapPin className="size-3 text-primary" />
              Patan, Nepal
            </div>
            <span className="portrait-code">&lt; always learning /&gt;</span>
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
            <h2 className="section-title">Ideas, built into something real.</h2>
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
          <div className="eyebrow mb-3">LET’S WORK TOGETHER</div>
          <h2>Good work starts with a conversation.</h2>
          <p>Looking for a curious, hands-on intern? Let’s talk.</p>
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
