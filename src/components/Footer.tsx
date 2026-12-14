import Link from "next/link";
import { CALENDAR_COPY } from "@/lib/calendar-copy";
import { EDITORIAL, type Translation } from "@/lib/content";
import { href, type Lang } from "@/lib/i18n";
import Brand from "./Brand";

export default function Footer({ lang, t }: { lang: Lang; t: Translation }) {
  return (
    <footer className="shell footer">
      <Link className="brand" href={href(lang)}><Brand /></Link>
      <div className="footerLinks" role="navigation" aria-label={EDITORIAL[lang].footerNav}>
        <Link href={href(lang, "work")}>{t.nav.work}</Link>
        <Link href={href(lang, "week")}>{CALENDAR_COPY[lang].nav}</Link>
        <Link href={href(lang, "offline")}>Offline</Link>
        <Link href={href(lang, "stack")}>{t.nav.stack}</Link>
        <Link href={href(lang, "imprint")}>{t.footer.imprint}</Link>
        {t.links.filter((link) => link.href.startsWith("https:")).map((link) => (
          <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.k}</a>
        ))}
      </div>
      <span className="mono">© {new Date().getFullYear()} · Zürich, CH</span>
    </footer>
  );
}
