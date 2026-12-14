import { notFound } from "next/navigation";
import ContactForm from "@/components/ContactForm";
import { TRANSLATIONS } from "@/lib/content";
import { LANGS, isLang } from "@/lib/i18n";
import { PORTFOLIO_COPY } from "@/lib/portfolio-copy";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = TRANSLATIONS[isLang(lang) ? lang : "en"];
  return { title: `${t.contact.title} · Selina Mogicato`, description: t.contact.blurb };
}

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TRANSLATIONS[lang];
  const copy = PORTFOLIO_COPY[lang];

  return (
    <main className="shell">
      <header className="heading"><h1>{copy.talk}</h1><p>{t.contact.blurb}</p></header>
      <div className="personal">
        <section className="panel dark">
          <h2>{copy.direct}</h2>
          <div className="contact-links">
            {t.links.map((link) => (
              <a key={link.href} href={link.href} {...(link.href.startsWith("https:") ? { target: "_blank", rel: "noreferrer" } : {})}>
                <span>{link.k}</span><span>{link.v} <span aria-hidden="true">↗</span></span>
              </a>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>{copy.write}</h2><ContactForm t={t.contact} lang={lang} />
        </section>
      </div>
    </main>
  );
}
