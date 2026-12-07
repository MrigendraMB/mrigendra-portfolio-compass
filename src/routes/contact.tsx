import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Mail, Linkedin, Github, Globe, MapPin } from "lucide-react";
import { PortfolioLayout } from "@/components/portfolio/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { profile } from "@/lib/portfolio";
export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Mrigendra Man Baidhya" },
      {
        name: "description",
        content:
          "Contact Mrigendra Man Baidhya about AI/ML, Python and software engineering internship opportunities.",
      },
      { property: "og:title", content: "Contact — Mrigendra Man Baidhya" },
      {
        property: "og:description",
        content: "Get in touch about internships and practical AI or software projects.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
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
          <span className="text-primary">03 /</span> GET IN TOUCH
        </div>
        <h1>
          Let’s build
          <br />
          something useful<span className="brand-dot">.</span>
        </h1>
        <p>
          I’m available for AI/ML, Python and software engineering internships. If you have an
          opportunity—or just want to talk about a project—I’d be happy to hear from you.
        </p>
      </div>
      <div className="contact-grid">
        <div>
          <div className="eyebrow">
            <span className="status-dot" />
            OPEN TO INTERNSHIPS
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
            GitHub / mrigendramb
            <ArrowUpRight className="ml-auto size-4" />
          </a>
          <a className="contact-row" href={profile.website} target="_blank" rel="noreferrer">
            <Globe className="size-5 text-primary" />
            mrigendramb.com.np
            <ArrowUpRight className="ml-auto size-4" />
          </a>
          <div className="contact-row">
            <MapPin className="size-5 text-primary" />
            Patan, Nepal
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
              placeholder="Tell me about the opportunity…"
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
