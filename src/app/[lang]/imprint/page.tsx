import { notFound } from "next/navigation";
import { TRANSLATIONS } from "@/lib/content";
import { LANGS, isLang, type Lang } from "@/lib/i18n";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = TRANSLATIONS[isLang(lang) ? lang : "en"];
  return { title: `${t.imprint.title} · Selina Mogicato`, robots: { index: false } };
}

export default async function ImprintPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TRANSLATIONS[lang as Lang];

  return (
    <main className="page shell editorialPage innerPage innerPageNarrow">
      <header className="tile tilePad pageIntro"><h1 className="pageTitle">{t.imprint.title}</h1></header>
      <dl className="tile tilePad imprintList">
        {t.imprintBlocks.map((b) => (
          <div className="imprintRow" key={b.k}>
            <dt className="metaKey" style={{ paddingTop: 3 }}>
              {b.k}
            </dt>
            <dd>
              {b.v}
              {b.link && (
                <>
                  {" "}
                  <a href={b.link.href} target="_blank" rel="license noreferrer">
                    {b.link.label}
                  </a>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
