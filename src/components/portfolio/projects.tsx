import { useState } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { projects, profile } from "@/lib/portfolio";
import { ProjectArt } from "./project-art";
export function ProjectCards() {
  const [selected, setSelected] = useState<(typeof projects)[number] | null>(null);
  return (
    <>
      <div className="project-grid">
        {projects.map((project) => (
          <article className="project-card" key={project.id}>
            <ProjectArt kind={project.id} />
            <div className="project-body">
              <div className="project-category">{project.category}</div>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <div className="stack-tags">
                {project.stack.map((item) => (
                  <span className="stack-tag" key={item}>
                    {item}
                  </span>
                ))}
              </div>
              <div className="project-bottom">
                <span>PROJECT / {project.number}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`View ${project.name}`}
                  onClick={() => setSelected(project)}
                >
                  View project
                  <ArrowUpRight />
                </Button>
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
                <p className="project-category">{selected.category}</p>
                <DialogTitle className="pt-3 leading-relaxed">{selected.name}</DialogTitle>
                <DialogDescription className="pt-3 leading-relaxed">
                  {selected.detail}
                </DialogDescription>
              </DialogHeader>
              <div className="stack-tags">
                {selected.stack.map((item) => (
                  <span key={item} className="stack-tag">
                    {item}
                  </span>
                ))}
              </div>
              <Button asChild variant="outline">
                <a href={profile.github} target="_blank" rel="noreferrer">
                  <Github />
                  GitHub profile
                  <ArrowUpRight />
                </a>
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
