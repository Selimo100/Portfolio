"use client";

import { useState } from "react";
import { ORDERED_PROJECTS, TRANSLATIONS } from "@/lib/content";
import { PORTFOLIO_COPY } from "@/lib/portfolio-copy";
import type { Lang } from "@/lib/i18n";
import ProjectCard from "./ProjectCard";

const FILTERS = ["all", "personal", "professional"] as const;

export default function ProjectsView({ lang }: { lang: Lang }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const filtered = ORDERED_PROJECTS.filter((project) => filter === "all" || project.cat === filter);

  return (
    <>
      <div className="filters" role="group" aria-label={PORTFOLIO_COPY[lang].filter}>
        {FILTERS.map((key) => (
          <button type="button" className="pill secondary" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
            {TRANSLATIONS[lang].filters[key]}
          </button>
        ))}
      </div>
      <div className="project-grid" id="projects">
        {filtered.map((project) => <ProjectCard key={project.id} project={project} lang={lang} heading="h2" />)}
      </div>
    </>
  );
}
