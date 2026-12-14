import Image from "next/image";
import { ProjectDetailsButton } from "@/components/ProjectDialogs";
import { PROJECT_DETAILS, type Project } from "@/lib/content";
import { PORTFOLIO_COPY } from "@/lib/portfolio-copy";
import type { Lang } from "@/lib/i18n";

export default function ProjectCard({ project, lang, heading: Heading = "h3", lead = false }: {
  project: Project;
  lang: Lang;
  heading?: "h2" | "h3";
  lead?: boolean;
}) {
  const copy = PORTFOLIO_COPY[lang];
  const id = project.id as keyof typeof copy.kinds;
  const name = project.name.replace(/ App$/, "");
  const alt = PROJECT_DETAILS[project.id]?.alt[lang] ?? project.name;
  const label = `${copy.details} · ${project.name}`;

  return (
    <article className={lead ? "feature" : "project"} id={project.id}>
      {lead && project.id === "momento" ? (
        <div className="feature-art">
          <Image src="/assets/images/momento_app_project.png" alt={alt} width={500} height={500} loading="eager" fetchPriority="high" />
        </div>
      ) : (
        <div className={`project-media ${lead ? "feature-project-media " : ""}${project.id}`}>
          <Image src={`/assets/images/${project.shot}`} alt={alt} fill sizes="(max-width: 680px) 100vw, 50vw"
            loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : "auto"} />
        </div>
      )}
      <div className={lead ? "feature-copy" : "project-copy"}>
        <div>
          <span className="mono">{copy.kinds[id] ?? project.tags.join(" · ")}</span>
          <Heading>{name}</Heading>
          <p>{copy.summaries[id] ?? project.desc[lang]}</p>
        </div>
        {lead ? (
          <div className="actions">
            <ProjectDetailsButton id={project.id} className="pill bright" label={label}>{copy.details} <span aria-hidden="true">↗</span></ProjectDetailsButton>
            {project.appStore && <a className="pill lightline" href={project.appStore} target="_blank" rel="noreferrer">App Store <span aria-hidden="true">↗</span></a>}
          </div>
        ) : (
          <ProjectDetailsButton id={project.id} className="round" label={label}><span aria-hidden="true">↗</span></ProjectDetailsButton>
        )}
      </div>
    </article>
  );
}
