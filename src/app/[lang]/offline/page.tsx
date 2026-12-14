import Image from "next/image";
import { notFound } from "next/navigation";
import ProjectCard from "@/components/ProjectCard";
import ProjectDialogs from "@/components/ProjectDialogs";
import SectionHeading from "@/components/SectionHeading";
import TopTracks from "@/components/TopTracks";
import SpotifyPlaylist from "@/components/SpotifyPlaylist";
import { ORDERED_PROJECTS, TRANSLATIONS } from "@/lib/content";
import { LANGS, href, isLang } from "@/lib/i18n";
import { OFFLINE_COPY, SPOTIFY_PLAYLIST_URL } from "@/lib/music";
import { PORTFOLIO_COPY } from "@/lib/portfolio-copy";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = isLang(lang) ? lang : "en";
  return {
    title: "Offline · Selina Mogicato",
    description: PORTFOLIO_COPY[locale].karateIntro,
    alternates: { canonical: new URL(href(locale, "offline"), "https://selina.mogicato.ch").href },
  };
}

export default async function OfflinePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TRANSLATIONS[lang];
  const copy = PORTFOLIO_COPY[lang];
  const offline = OFFLINE_COPY[lang];
  const kaisho = ORDERED_PROJECTS.find(({ id }) => id === "kaisho");

  return (
    <main className="shell offline-page">
      <header className="heading offline-heading">
        <h1>Offline</h1>
        <div className="actions">
          <a className="pill secondary" href="#karate">{t.nav.karate}</a>
          <a className="pill secondary" href="#musik">{offline.music}</a>
        </div>
      </header>
      <section id="karate" aria-labelledby="karate-title">
        <div className="karate-lead">
          <div>
            <span className="mono">Kaisho Karate Bassersdorf</span>
            <h2 id="karate-title">Karate</h2><p>{copy.karateIntro}</p>
          </div>
          <div className="dojo-art">
            <Image src="/assets/images/Kaisho_Logo.JPG" alt="Kaisho Karate Bassersdorf" width={245} height={325} loading="eager" />
          </div>
        </div>
        <div className="tri">
          {t.karateCards.map(({ k, title, text }) => (
            <article className="panel" key={title}><span className="mono">{k}</span><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
        <section className="section" id="milestones" aria-labelledby="milestones-title">
          <SectionHeading title={t.karate.milestones} id="milestones-title" />
          <ol className="timeline">
            {t.karateTimeline.map(({ when, what, note }) => (
              <li key={`${when}-${what}`}><span className="mono">{when}</span><div><h3>{what}</h3><p>{note}</p></div></li>
            ))}
          </ol>
        </section>
        <section className="section" id="dojo" aria-labelledby="dojo-title">
          <SectionHeading title={copy.dojoProject} id="dojo-title" />
          <ProjectDialogs lang={lang}>
            <div className="project-grid dojo-grid">
              {kaisho && <ProjectCard project={kaisho} lang={lang} heading="h3" />}
              <article className="panel ice club-website">
                <span className="mono">{offline.website}</span><h3>Kaisho Karate Bassersdorf</h3>
                <p>{offline.maintenance}</p>
                <a className="pill" href="https://kaisho-bassersdorf.ch/" target="_blank" rel="noreferrer">
                  kaisho-bassersdorf.ch <span aria-hidden="true">↗</span>
                </a>
              </article>
            </div>
          </ProjectDialogs>
        </section>
      </section>
      <section id="musik" className="section music-section" aria-labelledby="music-title">
        <span id="music" aria-hidden="true" />
        <SectionHeading title={offline.music} id="music-title" />
        <p className="music-intro">{offline.intro}</p>
        <div className="music-grid">
          <TopTracks lang={lang} />
          <SpotifyPlaylist lang={lang} url={SPOTIFY_PLAYLIST_URL} />
        </div>
      </section>
    </main>
  );
}
