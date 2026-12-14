import Link from "next/link";
import { notFound } from "next/navigation";
import { LANGS, href, isLang } from "@/lib/i18n";
import { PORTFOLIO_COPY } from "@/lib/portfolio-copy";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return {
    title: "Offline · Selina Mogicato",
    alternates: { canonical: new URL(href(isLang(lang) ? lang : "en", "offline"), "https://selina.mogicato.ch").href },
  };
}

export default async function KarateCompatibility({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const target = href(lang, "offline");
  return (
    <main className="shell">
      <script dangerouslySetInnerHTML={{
        __html: `location.replace(${JSON.stringify(target)}+location.search+(location.hash||"#karate"));`,
      }} />
      <header className="heading">
        <h1>Offline</h1>
        <p><Link href={`${target}#karate`}>{PORTFOLIO_COPY[lang].toKarate}</Link></p>
      </header>
    </main>
  );
}
