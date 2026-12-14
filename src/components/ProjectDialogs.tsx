"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ORDERED_PROJECTS, PROJECT_DETAILS, TRANSLATIONS, EDITORIAL, type Project } from "@/lib/content";
import { PORTFOLIO_COPY } from "@/lib/portfolio-copy";
import type { Lang } from "@/lib/i18n";
import Dialog from "./Dialog";

const ProjectContext = createContext<((id: string, trigger: HTMLButtonElement) => void) | null>(null);

export default function ProjectDialogs({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [active, setActive] = useState<{ project: Project; trigger: HTMLButtonElement } | null>(null);

  return (
    <ProjectContext.Provider value={(id, trigger) => {
      const project = ORDERED_PROJECTS.find((item) => item.id === id);
      if (project) setActive({ project, trigger });
    }}>
      {children}
      {active && (
        <ProjectDetail key={active.project.id} project={active.project} lang={lang} onClose={() => {
          setActive(null);
          if (active.trigger.isConnected) active.trigger.focus({ preventScroll: true });
        }} />
      )}
    </ProjectContext.Provider>
  );
}

export function ProjectDetailsButton({
  id, className, children, label,
}: { id: string; className: string; children: ReactNode; label?: string }) {
  const open = useContext(ProjectContext);
  return (
    <button type="button" className={className} aria-label={label} aria-haspopup="dialog"
      onClick={(event) => open?.(id, event.currentTarget)}>
      {children}
    </button>
  );
}

function ProjectDetail({ project, lang, onClose }: { project: Project; lang: Lang; onClose: () => void }) {
  const t = TRANSLATIONS[lang];
  const copy = PORTFOLIO_COPY[lang];
  const details = PROJECT_DETAILS[project.id];
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (playing) video.current?.focus({ preventScroll: true });
  }, [playing]);

  return (
    <Dialog className="project-dialog" title={project.name} label={copy.kinds[project.id as keyof typeof copy.kinds] ?? project.tags.join(" · ")}
      closeLabel={copy.close} onClose={onClose}>
      <span className="mono">{project.period[lang]}</span>
      <p>{project.desc[lang]}</p>
      {details && <p>{details.context[lang]}</p>}
      <ul className="chips" aria-label={EDITORIAL[lang].tech}>
        {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
      </ul>
      <div className="gallery">
        <a className="project-shot" href={`/assets/images/${project.shot}`} target="_blank" rel="noreferrer"
          aria-label={`${EDITORIAL[lang].original} · ${project.name}`}>
          <Image src={`/assets/images/${project.shot}`} alt={details?.alt[lang] ?? project.name}
            fill sizes="(max-width: 850px) 93vw, 760px" loading="eager" />
        </a>
        {details?.media?.map(({ src, alt, width, height }) => (
          <a key={src} href={`/assets/images/${src}`} target="_blank" rel="noreferrer">
            <Image src={`/assets/images/${src}`} alt={alt[lang]} width={width} height={height} />
          </a>
        ))}
        {project.video && playing && (
          <video src={`/assets/images/${project.video}`} controls autoPlay playsInline ref={video} aria-label={t.ui.demo} />
        )}
      </div>
      <div className="actions">
        {project.url && <a className="pill secondary" href={project.url} target="_blank" rel="noreferrer">{EDITORIAL[lang].website} <span aria-hidden="true">↗</span></a>}
        {project.appStore && <a className="pill secondary" href={project.appStore} target="_blank" rel="noreferrer">App Store <span aria-hidden="true">↗</span></a>}
        {project.source && <a className="pill secondary" href={project.source} target="_blank" rel="noreferrer">{copy.source} <span aria-hidden="true">↗</span></a>}
        {project.video && !playing && <button type="button" className="pill secondary" onClick={() => setPlaying(true)}>{t.ui.demo}</button>}
      </div>
    </Dialog>
  );
}
