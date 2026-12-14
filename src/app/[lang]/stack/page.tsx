import { notFound } from "next/navigation";
import { STACK, TRANSLATIONS } from "@/lib/content";
import { LANGS, isLang, type Lang } from "@/lib/i18n";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = TRANSLATIONS[isLang(lang) ? lang : "en"];
  return { title: `${t.stack.title} · Selina Mogicato`, description: t.stack.sub };
}

export default async function StackPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TRANSLATIONS[lang as Lang];

  return (
    <main className="page shell editorialPage innerPage">
      <header className="tile tilePad pageIntro">
        <h1 className="pageTitle">{t.stack.title}</h1>
        <p className="lede">{t.stack.sub}</p>
      </header>
      <div className="stackGrid">
        {STACK.map((g) => (
          <section className="tile stackGroup" key={g.group}>
            <div className="stackHead">
              <h2>{g.group}</h2>
            </div>
            <div className="chips">
              {g.items.map((i) => (
                <span className="chip" key={i.name}>
                  {i.icon && <i className={`chipIcon ${i.icon}`} aria-hidden="true" />}
                  {i.name}
                </span>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
