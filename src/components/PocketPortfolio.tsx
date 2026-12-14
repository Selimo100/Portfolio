import PhoneSimulator from "./PhoneSimulator";
import { PORTFOLIO_COPY } from "@/lib/portfolio-copy";
import { TRANSLATIONS } from "@/lib/content";
import type { Lang } from "@/lib/i18n";

export default function PocketPortfolio({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang];
  return (
    <section className="section panel ice pocket-portfolio" id="pocket" tabIndex={-1} aria-labelledby="pocket-title">
      <div>
        <span className="mono">Pocket Portfolio</span>
        <h2 id="pocket-title">{t.phone.title.replace(/[.!?]$/, "")}</h2>
        <p>{PORTFOLIO_COPY[lang].phone}</p>
      </div>
      <PhoneSimulator lang={lang} t={{ phone: t.phone, nav: t.nav }} />
    </section>
  );
}
