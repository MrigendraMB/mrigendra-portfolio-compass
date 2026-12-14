import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, BarChart3, Github, Globe, Linkedin, Mail, MapPin } from "lucide-react";
import { PortfolioLayout } from "@/components/portfolio/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { profile } from "@/lib/portfolio";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact - Mrigendra Man Baidhya" },
      {
        name: "description",
        content:
          "Contact Mrigendra Man Baidhya for full-stack, software engineering, AI/ML, data science, or general IT opportunities (internships, full-time, or remote).",
      },
      { property: "og:title", content: "Contact - Mrigendra Man Baidhya" },
      {
        property: "og:description",
        content: "Open to internships, full-time roles, and remote opportunities.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.mrigendramb.com.np/contact" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Contact - Mrigendra Man Baidhya" },
      {
        name: "twitter:description",
        content: "Open to internships, full-time roles, and remote opportunities.",
      },
      { name: "twitter:url", content: "https://www.mrigendramb.com.np/contact" },
    ],
    links: [{ rel: "canonical", href: "https://www.mrigendramb.com.np/contact" }],
  }),
  component: Contact,
});

function Contact() {
  const [notice, setNotice] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const message = String(data.get("message") ?? "");
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Portfolio enquiry from ${name}`)}&body=${encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`)}`;
    setNotice(true);
  }
  return (
    <PortfolioLayout>
      <div className="page-intro">
        <div className="eyebrow">
          <span className="text-primary">04 /</span> GET IN TOUCH
        </div>
        <h1>
          Get in
          <br />
          touch<span className="brand-dot">.</span>
        </h1>
        <p>
          Open to <strong>internships</strong>, <strong>full-time roles</strong>, and{" "}
          <strong>remote opportunities</strong> across full-stack development, software engineering,
          AI/ML engineering, data science, and general IT.
        </p>
      </div>
      <div className="contact-grid">
        <div>
          <div className="eyebrow">
            <span className="status-dot" />
            OPEN TO INTERNSHIPS, FULL-TIME &amp; REMOTE
          </div>
          <a className="contact-row" href={`mailto:${profile.email}`}>
            <Mail className="size-5 text-primary" />
            <span className="break-all">{profile.email}</span>
            <ArrowUpRight className="ml-auto size-4 shrink-0" />
          </a>
          <a className="contact-row" href={profile.linkedin} target="_blank" rel="noreferrer">
            <Linkedin className="size-5 text-primary" />
            LinkedIn
            <ArrowUpRight className="ml-auto size-4" />
          </a>
          <a className="contact-row" href={profile.github} target="_blank" rel="noreferrer">
            <Github className="size-5 text-primary" />
            GitHub / MrigendraMB
            <ArrowUpRight className="ml-auto size-4" />
          </a>
          <a className="contact-row" href={profile.tableauProfile} target="_blank" rel="noreferrer">
            <BarChart3 className="size-5 text-primary" />
            Tableau Public Profile
            <ArrowUpRight className="ml-auto size-4" />
          </a>
          <a className="contact-row" href={profile.portfolioUrl} target="_blank" rel="noreferrer">
            <Globe className="size-5 text-primary" />
            www.mrigendramb.com.np
            <ArrowUpRight className="ml-auto size-4" />
          </a>
          <div className="contact-row">
            <MapPin className="size-5 text-primary" />
            {profile.location}
          </div>
        </div>
        <form onSubmit={submit} className="space-y-5">
          <h2 className="text-xl font-semibold">Drop me a message.</h2>
          <div>
            <label htmlFor="name" className="text-xs block mb-2">
              Your name
            </label>
            <Input id="name" name="name" placeholder="Full name" required autoComplete="name" />
          </div>
          <div>
            <label htmlFor="email" className="text-xs block mb-2">
              Email address
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@company.com"
              required
              autoComplete="email"
            />
          </div>
          <div>
            <label htmlFor="message" className="text-xs block mb-2">
              Message
            </label>
            <Textarea
              id="message"
              name="message"
              placeholder="Tell me about the role or project…"
              rows={5}
              required
            />
          </div>
          <Button type="submit" size="lg">
            Compose email
            <ArrowUpRight />
          </Button>
          {notice && (
            <p role="status" className="text-xs text-muted-foreground">
              Your email app has been requested. Send the message there, or email {profile.email}{" "}
              directly.
            </p>
          )}
        </form>
      </div>
    </PortfolioLayout>
  );
}
