import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SectionHeading from "@/components/SectionHeading";
import { TRANSLATIONS } from "@/lib/content";
import { ENGAGEMENT_COPY, PORTFOLIO_COPY } from "@/lib/portfolio-copy";
import { LANGS, href, isLang } from "@/lib/i18n";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = TRANSLATIONS[isLang(lang) ? lang : "en"];
  return { title: `${t.about.title} · Selina Mogicato`, description: t.about.p1 };
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TRANSLATIONS[lang];
  const copy = PORTFOLIO_COPY[lang];
  const story = ENGAGEMENT_COPY[lang];

  return (
    <main className="shell">
      <header className="heading"><h1>{t.nav.about}</h1></header>
      <div className="personal">
        <article className="panel dark">
          <span className="mono">Sunrise · Zürich</span>
          <h2>{copy.aboutLead}</h2>
          <p>{t.about.p1}</p><p>{t.about.p2}</p>
          <div className="actions">
            <Link className="pill white" href={href(lang, "stack")}>{t.nav.stack} <span aria-hidden="true">→</span></Link>
            <Link className="pill lightline" href={`${href(lang, "offline")}#karate`}>{copy.toKarate} <span aria-hidden="true">→</span></Link>
          </div>
        </article>
        <div className="working-photo">
          <Image src="/assets/images/selina-working.png" alt={copy.working} fill sizes="(max-width: 680px) 100vw, 45vw" />
        </div>
      </div>
      <section className="section" id="engagement" tabIndex={-1} aria-labelledby="engagement-title">
        <SectionHeading id="engagement-title" title={copy.engage} />
        <article className="engagement-feature">
          <div className="engagement-copy">
            <h3>{story.title}</h3><p>{story.lead}</p><p className="reflection">{story.reflection}</p>
          </div>
          <div className="engagement-logo">
            <Image src="/assets/images/Infomorgen_Logo.png" alt="Infomorgen" width={1058} height={585} />
          </div>
        </article>
        <div className="engagement-events">
          {story.events.map(([title, body]) => <article className="panel" key={title}><h3>{title}</h3><p>{body}</p></article>)}
        </div>
      </section>
      <section className="section" aria-labelledby="timeline-title">
        <SectionHeading id="timeline-title" title={t.about.pathTitle} />
        <ol className="timeline">
          {t.timeline.map(({ when, what, where }) => (
            <li key={what}><span className="mono">{when}</span><div><h3>{what}</h3><p>{where}</p></div></li>
          ))}
        </ol>
      </section>
    </main>
  );
}
