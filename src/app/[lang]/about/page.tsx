import Image from "next/image";
import Link from "next/link";
import Portrait from "@/components/Portrait";
import { notFound } from "next/navigation";
import AboutMiniGame from "@/components/minigame/AboutMiniGame";
import TopTracks from "@/components/TopTracks";
import { EDITORIAL, MUSIC_COPY, TRANSLATIONS } from "@/lib/content";
import { LANGS, href, isLang } from "@/lib/i18n";

const skillProjects = ["momento", "gradia", "homelab"];
const skillNames = ["Momento", "Gradia", "HomeLab"];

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
  const copy = EDITORIAL[lang];

  return (
    <main className="page shell editorialPage aboutPage">
      <div className="editorialGrid aboutOpening">
        <header className="tile tilePad pageIntro aboutIntro">
          <h1 className="pageTitle">{t.about.title}</h1>
          <p className="lede">{t.about.p1}</p>
          <p>{t.about.p2}</p>
          <Link className="textAction" href={href(lang, "contact")}>{t.about.cv}</Link>
        </header>
        <div className="tile aboutPortrait">
          <Portrait sizes="(max-width: 620px) 100vw, 40vw" />
        </div>
        <section className="tile tilePad aboutTimeline" aria-labelledby="about-timeline">
          <h2 id="about-timeline">{t.about.pathTitle}</h2>
          <ol className="timeline">
            {t.timeline.map((entry) => (
              <li className="timelineRow" key={entry.what}>
                <span className="timelineWhen">{entry.when}</span>
                <div>
                  <h3 className="timelineWhat">{entry.what}</h3>
                  <p className="timelineWhere">{entry.where}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <div className="tile aboutFacts">
          <div className="workingPhoto">
            <Image src="/assets/images/selina-working.png" alt={copy.atWork} fill sizes="(max-width: 620px) 100vw, 33vw" />
          </div>
          <dl className="tilePad">
            {t.facts.map((fact) => (
              <div key={fact.k}>
                <dt className="metaKey">{fact.k}</dt>
                <dd>{fact.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <section id="teaching" aria-labelledby="teaching-heading">
        <div className="sectionHeading"><h2 id="teaching-heading">{copy.teachingTitle}</h2></div>
        <div className="editorialGrid storyGrid">
          {copy.outreach.map((story, index) => (
            <article className="tile tilePad storyTile" key={story.title}>
              <h3>{story.title}</h3>
              <p>{story.text}</p>
              {index === 2 && <Link className="textAction" href={href(lang, "karate")}>{t.nav.karate}</Link>}
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="skills-heading">
        <div className="sectionHeading">
          <h2 id="skills-heading">{copy.skillsTitle}</h2>
          <Link className="textAction" href={href(lang, "stack")}>{copy.allTools}</Link>
        </div>
        <div className="editorialGrid storyGrid">
          {copy.skills.map((skill, index) => (
            <article className="tile tilePad storyTile skillTile" key={skill.title}>
              <h3>{skill.title}</h3>
              <p>{skill.text}</p>
              <Link className="textAction" href={`${href(lang, "work")}#${skillProjects[index]}`}>
                {skillNames[index]}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <div className="editorialGrid aboutExtras">
        <div id="mini-game" className="tile tilePad aboutGame">
          <AboutMiniGame lang={lang} />
        </div>
        <section className="tile tilePad musicTile" aria-labelledby="music-heading">
          <h2 id="music-heading">Spotify</h2>
          <p>{MUSIC_COPY[lang].intro}</p>
          <TopTracks lang={lang} />
        </section>
      </div>
    </main>
  );
}
