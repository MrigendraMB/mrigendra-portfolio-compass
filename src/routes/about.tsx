import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, GraduationCap, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PortfolioLayout, SocialLinks, CVButton } from "@/components/portfolio/layout";
import portrait from "@/assets/mrigendra-cutout-framed.asset.json";
export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Mrigendra Man Baidhya" },
      {
        name: "description",
        content:
          "Mrigendra is a final-year BSc (Hons) Computer Science student specializing in AI at Taylor’s University (IIMS), based in Patan, Nepal.",
      },
      { property: "og:title", content: "About — Mrigendra Man Baidhya" },
      {
        property: "og:description",
        content: "A curious, hands-on AI-specialized computer science student in Nepal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});
function About() {
  return (
    <PortfolioLayout>
      <div className="page-intro">
        <div className="eyebrow">
          <span className="text-primary">02 /</span> A LITTLE ABOUT ME
        </div>
        <h1>
          Curious by nature.
          <br />
          Hands-on by choice<span className="brand-dot">.</span>
        </h1>
      </div>
      <div className="about-grid">
        <div>
          <div className="portrait-frame">
            <img src={portrait.url} alt="Mrigendra Man Baidhya" />
            <span className="portrait-caption">
              <MapPin className="size-3" />
              Patan, Nepal
            </span>
          </div>
          <SocialLinks />
        </div>
        <div className="space-y-6">
          <p className="text-sm leading-8 text-muted-foreground">
            I’m Mrigendra, a final-year BSc (Hons) Computer Science student specializing in
            Artificial Intelligence at Taylor’s University (IIMS). I enjoy taking an idea from a
            Python script to something people can actually use.
          </p>
          <p className="text-sm leading-8 text-muted-foreground">
            My work explores computer vision, machine learning, and practical web applications. I’m
            comfortable building in Python and Linux, experimenting with local models, and learning
            by making things work.
          </p>
          <div className="contact-row">
            <GraduationCap className="text-primary size-5" />
            <div>
              BSc (Hons) Computer Science
              <p className="text-xs text-muted-foreground mt-2">
                AI Specialization · Taylor’s University (IIMS)
              </p>
              <p className="eyebrow mt-2">STUDENT ID: 0369878</p>
            </div>
          </div>
          <div>
            <p className="eyebrow">TOOLS I WORK WITH</p>
            <div className="stack-tags">
              {[
                "Python",
                "Linux",
                "OpenCV",
                "MediaPipe",
                "scikit-learn",
                "Streamlit",
                "SQL",
                "Git",
              ].map((skill) => (
                <span key={skill} className="stack-tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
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
    </PortfolioLayout>
  );
}
