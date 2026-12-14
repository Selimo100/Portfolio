import { notFound } from "next/navigation";
import PocketPortfolio from "@/components/PocketPortfolio";
import ProjectsView from "@/components/ProjectsView";
import { EDITORIAL, TRANSLATIONS } from "@/lib/content";
import { LANGS, isLang } from "@/lib/i18n";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = TRANSLATIONS[isLang(lang) ? lang : "en"];
  return { title: `${t.work.pageTitle} · Selina Mogicato`, description: t.work.pageSub };
}

export default async function WorkPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { work, phone, filters, nav, ui, launch } = TRANSLATIONS[lang];

  return (
    <main className="page shell editorialPage">
      <header className="tile tilePad pageIntro">
        <h1 className="pageTitle">{work.pageTitle}</h1>
        <p className="lede">{EDITORIAL[lang].catalogueIntro}</p>
      </header>
      <ProjectsView lang={lang} t={{ filters, ui, launch }} />
      <PocketPortfolio lang={lang} t={{ phone, filters, nav, ui, launch }} />
    </main>
  );
}
