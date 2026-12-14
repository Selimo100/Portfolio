import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Desk from "@/components/Desk";
import Portrait from "@/components/Portrait";
import ProjectCard from "@/components/ProjectCard";
import ProjectDialogs from "@/components/ProjectDialogs";
import SectionHeading from "@/components/SectionHeading";
import { CalendarChip } from "@/components/CalendarChip";
import { CALENDAR_COPY } from "@/lib/calendar-copy";
import { FEATURED_PROJECTS, TRANSLATIONS } from "@/lib/content";
import { PORTFOLIO_COPY } from "@/lib/portfolio-copy";
import { LANGS, href, isLang } from "@/lib/i18n";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TRANSLATIONS[lang];
  const copy = PORTFOLIO_COPY[lang];
  const calendar = CALENDAR_COPY[lang];
  const [lead, ...others] = FEATURED_PROJECTS;

  return (
    <main className="shell home-page">
      <div className="nameplate">
        <div className="name-meta mono">
          <span><i className="signal" aria-hidden="true" />{copy.role}</span>
          <span>{copy.location}</span>
        </div>
        <h1>Selina Mogicato</h1>
      </div>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="mono">Sunrise · BMS-W</div>
          <h2 id="hero-title">{copy.hero1} <span>{copy.hero2}</span></h2>
          <p>{copy.heroText}</p>
          <div className="actions">
            <Link className="pill bright" href={href(lang, "work")}>{copy.seeWork} <span aria-hidden="true">→</span></Link>
            <Link className="pill lightline" href={href(lang, "about")}>{t.nav.about}</Link>
          </div>
        </div>
        <div className="hero-media">
          <Portrait sizes="(max-width: 680px) 100vw, 47vw" className="hero-portrait" />
          <span className="hero-badge"><Image src="/assets/images/Logo.png" alt="" width={44} height={44} /></span>
        </div>
      </section>

      {lead && (
        <ProjectDialogs lang={lang}>
          <section className="work-home" aria-labelledby="selected-projects">
            <SectionHeading id="selected-projects" title={copy.selected} action={
              <Link className="pill secondary" href={href(lang, "work")}>{t.work.all} <span aria-hidden="true">→</span></Link>
            } />
            <ProjectCard project={lead} lang={lang} lead />
            {others.length > 0 && <div className="project-grid">
              {others.map((project) => <ProjectCard project={project} lang={lang} key={project.id} />)}
            </div>}
          </section>
        </ProjectDialogs>
      )}

      <section className="week-teaser" aria-labelledby="week-teaser-title">
        <div>
          <h2 id="week-teaser-title">{calendar.homeTitle}</h2>
          <div className="calendar-key">
            {(["work", "school", "training"] as const).map((category) => (
              <CalendarChip key={category} category={category} label={calendar.categories[category]} />
            ))}
          </div>
        </div>
        <Link className="pill secondary" href={href(lang, "week")}>{calendar.homeLink} <span aria-hidden="true">→</span></Link>
      </section>

      <Desk lang={lang} />
      <section className="section" aria-labelledby="beyond-title">
        <SectionHeading id="beyond-title" title={copy.beyond} />
        <div className="personal">
          <article className="panel dark">
            <span className="mono">Sunrise</span><h3>{copy.engage}</h3><p>{copy.engageIntro}</p>
            <Link className="pill white" href={`${href(lang, "about")}#engagement`}>{copy.moreAbout} <span aria-hidden="true">→</span></Link>
          </article>
          <article className="panel ice">
            <span className="mono">Kaisho · Bassersdorf</span><h3>{copy.dojoTitle}</h3><p>{copy.dojoIntro}</p>
            <Link className="pill" href={`${href(lang, "offline")}#karate`}>{copy.toKarate} <span aria-hidden="true">→</span></Link>
          </article>
        </div>
      </section>
      <section className="section closeout" aria-labelledby="contact-title">
        <div><h2 id="contact-title">{copy.talk}</h2><p>{copy.talkText}</p></div>
        <Link className="pill" href={href(lang, "contact")}>{t.nav.contact} <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  );
}
