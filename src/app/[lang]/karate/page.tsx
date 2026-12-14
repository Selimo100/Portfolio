import { notFound } from "next/navigation";
import { TRANSLATIONS } from "@/lib/content";
import { LANGS, isLang } from "@/lib/i18n";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = TRANSLATIONS[isLang(lang) ? lang : "en"];
  return { title: `${t.nav.karate} · Selina Mogicato`, description: t.karate.blurb };
}

export default async function KaratePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TRANSLATIONS[lang];

  return (
    <main className="page shell editorialPage innerPage">
      <header className="tile tilePad pageIntro">
        <h1 className="pageTitle">{t.nav.karate}</h1>
        <p className="lede">{t.karate.blurb}</p>
      </header>

      <div className="editorialGrid storyGrid">
        {t.karateCards.map((card) => (
          <section className="tile tilePad storyTile" key={card.title}>
            <h2>{card.title}</h2>
            <p>{card.text}</p>
          </section>
        ))}
      </div>

      <section className="tile tilePad">
        <h2>{t.karate.milestones}</h2>
        <ol className="timeline">
          {t.karateTimeline.map((entry) => (
            <li className="timelineRow" key={`${entry.when}-${entry.what}`}>
              <span className="timelineWhen">{entry.when}</span>
              <div>
                <h3 className="timelineWhat">{entry.what}</h3>
                <p className="timelineWhere">{entry.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
