import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
} from "lucide-react";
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

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xpprrwvz";

export function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const gotcha = String(data.get("_gotcha") ?? "");

    setStatusMsg(null);
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
        },
        body: JSON.stringify({ name, email, message, _gotcha: gotcha }),
      });

      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        errors?: Array<{ message?: string }>;
      };

      if (!response.ok) {
        const firstErr = body.errors?.find((e) => e.message)?.message ?? body.error;
        setErrorMsg(firstErr ?? "Unable to send your message right now. Please try again.");
        return;
      }

      form.reset();
      setStatusMsg("Thanks for reaching out! Your message has been sent.");
    } catch {
      setErrorMsg("Network error while sending your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} action={FORMSPREE_ENDPOINT} method="POST" className="space-y-5">
      <h2 className="text-xl font-semibold">Drop me a message.</h2>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-gotcha">Leave this field empty</label>
        <input id="contact-gotcha" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label htmlFor="name" className="text-xs block mb-2">
          Your name
        </label>
        <Input
          id="name"
          name="name"
          placeholder="Full name"
          minLength={2}
          maxLength={100}
          required
          disabled={submitting}
          autoComplete="name"
        />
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
          maxLength={200}
          required
          disabled={submitting}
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
          minLength={10}
          maxLength={2000}
          required
          disabled={submitting}
        />
      </div>
      <Button type="submit" size="lg" disabled={submitting}>
        {submitting ? "Sending…" : "Send message"}
        <ArrowUpRight />
      </Button>
      {statusMsg && (
        <p role="status" className="text-xs text-foreground flex items-center gap-2">
          <CheckCircle2 className="size-4 text-success shrink-0" />
          <span>{statusMsg}</span>
        </p>
      )}
      {errorMsg && (
        <p role="alert" className="chat-error m-0">
          <AlertCircle className="size-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </p>
      )}
    </form>
  );
}

function Contact() {
  return (
    <PortfolioLayout>
      <div className="page-intro">
        <div className="eyebrow">CONTACT</div>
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
        <ContactForm />
      </div>
    </PortfolioLayout>
  );
}
