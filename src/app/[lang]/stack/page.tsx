import { notFound } from "next/navigation";
import { STACK, TRANSLATIONS } from "@/lib/content";
import { LANGS, isLang } from "@/lib/i18n";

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
  const { stack } = TRANSLATIONS[lang];

  return (
    <main className="shell">
      <header className="heading"><h1>{stack.title}</h1><p>{stack.sub}</p></header>
      <div className="stack-grid">
        {STACK.map((group) => (
          <article className="panel" key={group.group}>
            <h2>{group.group}</h2>
            <ul className="chips">{group.items.map(({ name }) => <li key={name}>{name}</li>)}</ul>
          </article>
        ))}
      </div>
    </main>
  );
}
