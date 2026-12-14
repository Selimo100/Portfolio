import { notFound } from "next/navigation";
import PocketPortfolio from "@/components/PocketPortfolio";
import ProjectDialogs from "@/components/ProjectDialogs";
import ProjectsView from "@/components/ProjectsView";
import { TRANSLATIONS } from "@/lib/content";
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
  const { work } = TRANSLATIONS[lang];

  return (
    <main className="shell">
      <header className="heading"><h1>{work.pageTitle}</h1><p>{work.pageSub}</p></header>
      <ProjectDialogs lang={lang}>
        <ProjectsView lang={lang} />
        <PocketPortfolio lang={lang} />
      </ProjectDialogs>
    </main>
  );
}
