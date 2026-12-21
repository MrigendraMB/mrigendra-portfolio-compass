import { useState } from "react";
import { ArrowUpRight, ExternalLink, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { projects, type PortfolioProject, type ProjectStatus } from "@/lib/portfolio";

const statusStyle: Record<ProjectStatus, string> = {
  completed: "status-badge status-completed",
  "in-progress": "status-badge status-progress",
  active: "status-badge status-active",
  published: "status-badge status-published",
};

export function ProjectCards() {
  const [selected, setSelected] = useState<PortfolioProject | null>(null);
  return (
    <>
      <div className="project-grid">
        {projects.map((project) => (
          <article
            className={`project-card ${project.featured ? "project-card-featured" : ""} ${project.status === "in-progress" ? "project-card-progress" : ""}`}
            key={project.id}
          >
            <div className="project-body">
              <div className="project-card-head">
                <span className="project-category">
                  {project.number} · {project.category}
                </span>
                <span className={statusStyle[project.status]}>{project.statusLabel}</span>
              </div>
              <h3>{project.title}</h3>
              {project.tagline && <p className="project-tagline">{project.tagline}</p>}
              <p>{project.description}</p>
              {project.contribution && (
                <div className="project-contribution">
                  <span className="contribution-label">My contribution:</span>{" "}
                  {project.contribution}
                </div>
              )}
              <div className="stack-tags">
                {project.stack.map((item) => (
                  <span className="stack-tag" key={item}>
                    {item}
                  </span>
                ))}
              </div>
              <div className="project-bottom">
                <span>PROJECT / {project.number}</span>
                <div className="flex items-center gap-2">
                  {project.githubUrl && (
                    <Button variant="ghost" size="sm" asChild>
                      <a href={project.githubUrl} target="_blank" rel="noreferrer">
                        <Github className="size-3.5" />
                        Repo
                      </a>
                    </Button>
                  )}
                  {project.liveUrl && (
                    <Button variant={project.featured ? "default" : "ghost"} size="sm" asChild>
                      <a href={project.liveUrl} target="_blank" rel="noreferrer">
                        <ExternalLink className="size-3.5" />
                        {project.liveLabel ?? "Live"}
                      </a>
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`View ${project.name}`}
                    onClick={() => setSelected(project)}
                  >
                    Details
                    <ArrowUpRight />
                  </Button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="project-category">{selected.category}</p>
                  <span className={statusStyle[selected.status]}>{selected.statusLabel}</span>
                </div>
                <DialogTitle className="pt-3 leading-relaxed">{selected.name}</DialogTitle>
                {selected.tagline && <p className="project-tagline pt-1">{selected.tagline}</p>}
                <DialogDescription className="pt-3 leading-relaxed">
                  {selected.detail}
                </DialogDescription>
              </DialogHeader>
              {selected.contribution && (
                <div className="project-contribution">
                  <span className="contribution-label">Individual contribution:</span>{" "}
                  {selected.contribution}
                </div>
              )}
              <div className="stack-tags">
                {selected.stack.map((item) => (
                  <span key={item} className="stack-tag">
                    {item}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                {selected.githubUrl && (
                  <Button asChild variant="outline">
                    <a href={selected.githubUrl} target="_blank" rel="noreferrer">
                      <Github />
                      GitHub repository
                      <ArrowUpRight />
                    </a>
                  </Button>
                )}
                {selected.liveUrl && (
                  <Button asChild variant={selected.featured ? "default" : "outline"}>
                    <a href={selected.liveUrl} target="_blank" rel="noreferrer">
                      <ExternalLink />
                      {selected.liveLabel ?? "Open external link"}
                      <ArrowUpRight />
                    </a>
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
