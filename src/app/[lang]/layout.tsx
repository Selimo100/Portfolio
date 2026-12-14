import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Momo from "@/components/Momo";
import Document, { SITE_METADATA } from "../document";
import ArcadeHotkey from "@/components/ArcadeHotkey";
import { EDITORIAL, TRANSLATIONS } from "@/lib/content";
import { LANGS, isLang } from "@/lib/i18n";

export const metadata = SITE_METADATA;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  const t = TRANSLATIONS[lang];

  return (
    <Document lang={lang}>
      <div className="appShell" data-lang={lang}>
        <a className="skipLink" href="#main">{EDITORIAL[lang].skip}</a>
        <Header lang={lang} nav={t.nav} />
        <div id="main" className="appMain" tabIndex={-1}>{children}</div>
        <Footer lang={lang} t={t} />
        <ArcadeHotkey />
        <Momo lang={lang} momo={t.momo} />
      </div>
    </Document>
  );
}
