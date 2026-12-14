import { notFound } from "next/navigation";
import { TRANSLATIONS } from "@/lib/content";
import { LANGS, isLang } from "@/lib/i18n";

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
  const t = TRANSLATIONS[lang];

  return (
    <main className="shell">
      <header className="heading"><h1>{t.imprint.title}</h1></header>
      <div className="stack-grid imprint">
        {t.imprintBlocks.map((block) => (
          <article className="panel" key={block.k}>
            <h2>{block.k}</h2><p>{block.v}</p>
            {block.link && <a className="pill secondary" href={block.link.href} target="_blank" rel="license noreferrer">{block.link.label}</a>}
          </article>
        ))}
      </div>
    </main>
  );
}
