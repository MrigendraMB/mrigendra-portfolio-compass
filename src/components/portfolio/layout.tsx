import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, MessageSquare, Download, Github, Linkedin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Assistant } from "./assistant";
import { profile } from "@/lib/portfolio";
export function SocialLinks() {
  return (
    <div className="social-links">
      <a
        className="social-link"
        href={profile.github}
        aria-label="GitHub"
        title="GitHub"
        target="_blank"
        rel="noreferrer"
      >
        <Github className="size-4" />
      </a>
      <a
        className="social-link"
        href={profile.linkedin}
        aria-label="LinkedIn"
        title="LinkedIn"
        target="_blank"
        rel="noreferrer"
      >
        <Linkedin className="size-4" />
      </a>
      <a
        className="social-link"
        href={`mailto:${profile.email}`}
        aria-label="Email Mrigendra"
        title="Email"
      >
        <Mail className="size-4" />
      </a>
    </div>
  );
}
export function CVButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      {profile.cvAvailable ? (
        <Button variant="outline" size="lg" asChild>
          <a href={profile.cvUrl} download="Mrigendra_Man_Baidhya_Resume.pdf">
            <Download />
            Download CV
          </a>
        </Button>
      ) : (
        <Button variant="outline" size="lg" onClick={() => setOpen(true)}>
          <Download />
          Download CV
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>CV coming soon</DialogTitle>
            <DialogDescription>
              The PDF will be added shortly. In the meantime, contact me for my latest CV.
            </DialogDescription>
          </DialogHeader>
          <Button asChild>
            <a href={`mailto:${profile.email}?subject=CV%20request`}>
              Request my CV
              <Mail />
            </a>
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function AskButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  function ask() {
    const chat = document.getElementById("portfolio-qa");
    if (chat) {
      chat.scrollIntoView({ behavior: "smooth", block: "center" });
      chat.querySelector("textarea")?.focus({ preventScroll: true });
    } else setOpen(true);
  }
  return (
    <>
      <Button size={compact ? "default" : "lg"} onClick={ask}>
        <MessageSquare />
        {compact ? "Chat" : "Chat with Assistant"}
        {!compact && <ArrowUpRight />}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Chat with Mrigendra&apos;s Assistant</DialogTitle>
            <DialogDescription>
              AI portfolio assistant representing Mrigendra Man Baidhya
            </DialogDescription>
          </DialogHeader>
          <Assistant focusOnMount />
        </DialogContent>
      </Dialog>
    </>
  );
}
export function PortfolioLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="site-shell">
      <header className="site-header">
        <Link to="/" className="brand" aria-label="Mrigendra home">
          MRIGENDRA<span className="brand-dot">.</span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          {(
            [
              { to: "/", label: "Home" },
              { to: "/projects", label: "Projects" },
              { to: "/about", label: "About" },
              { to: "/contact", label: "Contact" },
            ] as const
          ).map((item) => (
            <Link key={item.to} to={item.to} data-active={pathname === item.to}>
              {item.label}
            </Link>
          ))}
        </nav>
        <AskButton compact />
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <span>© 2026 Mrigendra Man Baidhya</span>
        <span className="flex items-center gap-2">
          <span className="status-dot" />
          Based in {profile.location} <span className="text-border">/</span> Internships, Full-Time
          &amp; Remote
        </span>
        <a
          href={profile.github}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1"
        >
          GitHub / MrigendraMB
          <ArrowUpRight className="size-3" />
        </a>
      </footer>
    </div>
  );
}
