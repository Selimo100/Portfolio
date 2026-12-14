"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import AppStoreBadge from "@/components/AppStoreBadge";
import ProjectCard from "@/components/ProjectCard";
import { EDITORIAL, PROJECTS, PROJECT_DETAILS, type Project, type Translation } from "@/lib/content";
import type { Lang } from "@/lib/i18n";

const FILTERS = ["all", "personal", "professional"] as const;
type Copy = Pick<Translation, "filters" | "ui" | "launch">;

export default function ProjectsView({ lang, t }: { lang: Lang; t: Copy }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [active, setActive] = useState<Project | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const copy = EDITORIAL[lang];
  const filtered = PROJECTS.filter((project) => filter === "all" || project.cat === filter);

  return (
    <>
      <div className="filters" role="group" aria-label={copy.filter}>
        {FILTERS.map((key) => (
          <button type="button" className="filter" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
            {t.filters[key]}
          </button>
        ))}
      </div>
      <div className="editorialGrid catalogueGrid">
        {filtered.map((project) => (
          <ProjectCard key={project.id} project={project} lang={lang} filters={t.filters} pill={t.launch.badge}
            action={
              <button type="button" className="textAction" aria-haspopup="dialog" aria-label={`${copy.details} · ${project.name}`}
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setActive(project);
                }}
              >
                {copy.details} <span aria-hidden="true">+</span>
              </button>
            }
          />
        ))}
      </div>
      {active && (
        <ProjectDialog key={active.id} project={active} lang={lang} t={t} onClose={() => {
          setActive(null);
          opener.current?.focus({ preventScroll: true });
        }} />
      )}
    </>
  );
}

function ProjectDialog({ project, lang, t, onClose }: {
  project: Project; lang: Lang; t: Copy; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const copy = EDITORIAL[lang];
  const titleId = `details-${project.id}`;
  const details = PROJECT_DETAILS[project.id];

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;

    const overflow = document.body.style.overflow;
    modal.showModal();
    closeButton.current?.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    if (playing) video.current?.focus({ preventScroll: true });
  }, [playing]);

  function dismiss() {
    dialog.current?.close();
    onClose();
  }

  return (
    <dialog className="projectDialog" ref={dialog} aria-labelledby={titleId} onCancel={(event) => {
      event.preventDefault();
      dismiss();
    }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const items = [...event.currentTarget.querySelectorAll<HTMLElement>("a[href], button, video[controls]")];
        const first = items[0];
        const last = items.at(-1);
        const boundary = event.shiftKey ? first : last;
        if (document.activeElement === boundary) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }}
    >
      <div className="dialogContent" data-project={project.id}>
        <header className="dialogHead">
          <div>
            <div className="projectMeta"><span>{t.filters[project.cat]}</span><span>{project.period[lang]}</span></div>
            <h2 id={titleId}>{project.name}</h2>
          </div>
          <button type="button" className="iconBtn dialogClose" ref={closeButton} onClick={dismiss} aria-label={copy.close}>
            <span aria-hidden="true">×</span>
          </button>
        </header>
        <div className="projectCover dialogCover">
          <a href={`/assets/images/${project.shot}`} target="_blank" rel="noreferrer" aria-label={`${copy.original} · ${project.name}`}>
            <Image src={`/assets/images/${project.shot}`} alt={details?.alt[lang] ?? project.name} fill sizes="(max-width: 820px) 100vw, 820px" loading="eager" />
          </a>
        </div>
        <div className="dialogBody">
          <p>{project.desc[lang]}</p>
          {details && <p>{details.context[lang]}</p>}
          <ul className="tags" aria-label={copy.tech}>
            {project.tags.map((tag) => <li className="tag" key={tag}>{tag}</li>)}
          </ul>
          <div className="buttonRow">
            {project.appStore && <AppStoreBadge href={project.appStore} top={t.launch.badgeTop} label={t.launch.badge} />}
            {project.url && <a className="btn btnGhost" href={project.url} target="_blank" rel="noreferrer">{copy.website}</a>}
            {project.source && <a className="btn btnGhost" href={project.source} target="_blank" rel="noreferrer">{copy.source}</a>}
            {project.video && !playing && <button type="button" className="btn btnGhost" onClick={() => setPlaying(true)}>{t.ui.demo}</button>}
          </div>
          {project.video && playing && (
            <video className="projectVideo" src={`/assets/images/${project.video}`} controls autoPlay playsInline ref={video} aria-label={t.ui.demo} />
          )}
          {details?.media && (
            <div className="projectGallery">
              {details.media.map(({ src, alt, width, height }) => (
                <a key={src} href={`/assets/images/${src}`} target="_blank" rel="noreferrer">
                  <Image src={`/assets/images/${src}`} alt={alt[lang]} width={width} height={height} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
