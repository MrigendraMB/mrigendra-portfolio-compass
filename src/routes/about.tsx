import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Cpu,
  GraduationCap,
  Heart,
  Languages,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PortfolioLayout, SocialLinks, CVButton } from "@/components/portfolio/layout";
import { profile, skillCategories } from "@/lib/portfolio";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About - Mrigendra Man Baidhya" },
      {
        name: "description",
        content:
          "BCS student at IIMS (Taylor's University) in Kathmandu, Nepal. Focused on full-stack development, AI engineering, and Tableau data visualization.",
      },
      { property: "og:title", content: "About - Mrigendra Man Baidhya" },
      {
        property: "og:description",
        content: "Education, honest technical skills, hardware background, and career direction.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.mrigendramb.com.np/about" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "About - Mrigendra Man Baidhya" },
      {
        name: "twitter:description",
        content: "Education, honest technical skills, hardware background, and career direction.",
      },
      { name: "twitter:url", content: "https://www.mrigendramb.com.np/about" },
    ],
    links: [{ rel: "canonical", href: "https://www.mrigendramb.com.np/about" }],
  }),
  component: About,
});

function About() {
  return (
    <PortfolioLayout>
      <div className="page-intro">
        <div className="eyebrow">
          <span className="text-primary">02 /</span> ABOUT ME
        </div>
        <h1>
          Background, skills &amp;
          <br />
          direction<span className="brand-dot">.</span>
        </h1>
      </div>
      <div className="about-grid">
        <div>
          <div className="portrait-frame">
            <img src="/images/mrigendra-portrait.png" alt="Mrigendra Man Baidhya" />
            <span className="portrait-caption">
              <MapPin className="size-3 text-primary" />
              {profile.location}
            </span>
          </div>
          <SocialLinks />
          <div className="about-side-card">
            <div className="eyebrow mb-3">
              <Languages className="size-3.5 text-primary" />
              LANGUAGES
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              {profile.languages.map((lang) => (
                <div key={lang.name} className="flex justify-between gap-4">
                  <span className="text-foreground">{lang.name}</span>
                  <span>{lang.level}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="about-side-card">
            <div className="eyebrow mb-3">
              <Heart className="size-3.5 text-primary" />
              OUTSIDE TECH
            </div>
            <ul className="space-y-2 text-xs text-muted-foreground">
              {profile.personalInterests.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="space-y-6">
          <p className="text-sm leading-8 text-muted-foreground">
            {profile.intro} My career focus is becoming a{" "}
            <span className="text-foreground font-medium">{profile.role}</span>. While I am
            especially interested in AI/ML engineering, dedicated AI roles are relatively scarce in
            the Nepal job market, so I am actively strengthening my full-stack and general software
            development skills alongside AI work.
          </p>
          <p className="text-sm leading-8 text-muted-foreground">
            I believe strong software engineering depends on communication, teamwork, and
            collaboration as much as technical ability. I learn quickly, stay analytical under new
            problems, and enjoy helping teammates move work forward.
          </p>
          <div className="contact-row">
            <GraduationCap className="text-primary size-5 shrink-0" />
            <div>
              <div className="font-medium text-foreground">{profile.education.degree}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {profile.education.institution} · {profile.education.academicStatus}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {profile.education.industrialTraining} · Expected graduation:{" "}
                {profile.education.expectedGraduation}
              </p>
            </div>
          </div>
          <div className="contact-row">
            <ShieldCheck className="text-primary size-5 shrink-0" />
            <div>
              <div className="font-medium text-foreground">Experience &amp; Transparency</div>
              <p className="text-xs text-muted-foreground mt-1">
                I do not have formal professional employment, freelance contracts, or prior
                internships yet. Everything in my portfolio reflects academic coursework,
                self-directed projects, and hands-on learning.
              </p>
            </div>
          </div>
          <div className="contact-row">
            <Cpu className="text-primary size-5 shrink-0" />
            <div>
              <div className="font-medium text-foreground">Personal Strengths</div>
              <div className="stack-tags mt-2">
                {profile.strengths.map((strength) => (
                  <span key={strength} className="stack-tag">
                    {strength}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <Link to="/contact">
                Let’s talk
                <ArrowUpRight />
              </Link>
            </Button>
            <CVButton />
          </div>
        </div>
      </div>

      <section className="skills-section" aria-label="Categorized skills">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <span className="text-primary">03 /</span> HONEST SKILL PROFILE
            </div>
            <h2 className="section-title">Skills &amp; current proficiency.</h2>
            <p className="viz-subtitle">
              No inflated percentages. I can read and understand code reasonably well, and I am
              continuing to build independent full-application fluency across these areas.
            </p>
          </div>
        </div>
        <div className="skills-grid">
          {skillCategories.map((category) => (
            <article key={category.id} className="viz-card">
              <p className="project-category">{category.title.toUpperCase()}</p>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                {category.honestyNote}
              </p>
              <div className="skill-item-list">
                {category.items.map((item) => (
                  <div key={item.name} className="skill-item-row">
                    <span className="text-xs text-foreground">{item.name}</span>
                    <span className="stack-tag">{item.context}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </PortfolioLayout>
  );
}
