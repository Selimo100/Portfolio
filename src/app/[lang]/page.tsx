import Image from "next/image";
import Link from "next/link";
import Portrait from "@/components/Portrait";
import { notFound } from "next/navigation";
import AppStoreBadge from "@/components/AppStoreBadge";
import ProjectCard from "@/components/ProjectCard";
import { EDITORIAL, PROJECTS, TRANSLATIONS } from "@/lib/content";
import { LANGS, href, isLang } from "@/lib/i18n";

const homeProjects = ["gradia", "vibra", "homelab"];
const momento = PROJECTS.find((project) => project.id === "momento")!;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TRANSLATIONS[lang];
  const copy = EDITORIAL[lang];

  return (
    <main className="page shell editorialPage homePage">
      <div className="editorialGrid introduction">
        <section className="tile tilePad introductionCopy">
          <p className="siteLocation">{t.hero.location}</p>
          <h1><span>Selina</span>{" "}<span>Mogicato</span></h1>
          <p className="introRole">{copy.role}</p>
          <p className="introSummary">{copy.builds}</p>
          <div className="buttonRow">
            <Link className="btn btnPrimary" href={href(lang, "work")}>{t.hero.cta}</Link>
            <Link className="btn btnGhost" href={href(lang, "contact")}>{t.nav.contact}</Link>
          </div>
        </section>
        <div className="tile introductionPortrait">
          <Portrait sizes="(max-width: 620px) 100vw, 33vw" />
        </div>
      </div>

      <section aria-labelledby="selected-work">
        <div className="sectionHeading">
          <h2 id="selected-work">{t.work.title}</h2>
          <Link className="textAction" href={href(lang, "work")}>{t.work.all}</Link>
        </div>
        <article className="tile leadProject" data-project="momento">
          <div className="tilePad leadCopy">
            <div className="leadName">
              <Image src="/assets/images/icons/momento.png" alt="" width={48} height={48} />
              <div>
                <p className="projectMeta">iOS · Swift</p>
                <h3>Momento</h3>
              </div>
            </div>
            <p>{momento.desc[lang]}</p>
            <div className="buttonRow">
              {momento.appStore && <AppStoreBadge href={momento.appStore} top={t.launch.badgeTop} label={t.launch.badge} />}
              {momento.url && <a className="textAction" href={momento.url} target="_blank" rel="noreferrer">{copy.website} <span aria-hidden="true">↗</span></a>}
            </div>
          </div>
          <div className="projectCover leadCover">
            <Image src={`/assets/images/${momento.shot}`} alt="" fill sizes="(max-width: 620px) 100vw, 60vw" loading="eager" fetchPriority="high" />
          </div>
        </article>
        <div className="editorialGrid catalogueGrid homeCatalogue">
          {homeProjects.map((id) => {
            const project = PROJECTS.find((item) => item.id === id)!;
            return (
              <ProjectCard key={id} project={project} lang={lang} filters={t.filters} pill={t.launch.badge} heading="h3"
                action={<Link className="textAction" href={`${href(lang, "work")}#${id}`} aria-label={`${copy.inCatalogue} · ${project.name}`}>
                  {copy.inCatalogue}
                </Link>}
              />
            );
          })}
        </div>
      </section>

      <div className="editorialGrid homeExtras">
        <section className="tile tilePad teachingTeaser">
          <h2>{copy.teachingTitle}</h2>
          <p>{copy.teachingIntro}</p>
          <Link className="textAction" href={`${href(lang, "about")}#teaching`}>{t.nav.about}</Link>
        </section>
        <section className="tile tilePad gameTeaser">
          <h2>{copy.gameTitle}</h2>
          <p>{copy.gameTeaser}</p>
          <Link className="textAction" href={`${href(lang, "about")}#mini-game`}>{copy.gameLink}</Link>
        </section>
      </div>

      <section className="tile tilePad contactStrip">
        <div>
          <h2>{t.contact.title}</h2>
          <p>{copy.contactIntro}</p>
        </div>
        <Link className="btn btnPrimary" href={href(lang, "contact")}>{t.hero.cta2}</Link>
      </section>
    </main>
  );
}
