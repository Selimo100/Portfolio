import Image from "next/image";
import type { ReactNode } from "react";
import { AppleLogo } from "@/components/AppleLogo";
import type { Project, Translation } from "@/lib/content";
import type { Lang } from "@/lib/i18n";

export default function ProjectCard({
  project, lang, filters, pill, action, heading: Heading = "h2",
}: {
  project: Project;
  lang: Lang;
  filters: Translation["filters"];
  pill: string;
  action: ReactNode;
  heading?: "h2" | "h3";
}) {
  return (
    <article className="tile projectCard" id={project.id} data-project={project.id}>
      <div className="projectCover">
        <Image src={`/assets/images/${project.shot}`} alt="" fill sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw" />
      </div>
      <div className="tilePad projectCopy">
        <div className="projectMeta">
          <span>{filters[project.cat]}</span>
          <span>{project.period[lang]}</span>
        </div>
        <Heading>{project.name}</Heading>
        <p>{project.desc[lang]}</p>
        <div className="projectActions">
          {action}
          {project.appStore && (
            <a className="textAction storeAction" href={project.appStore} target="_blank" rel="noreferrer">
              <AppleLogo /> {pill}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
