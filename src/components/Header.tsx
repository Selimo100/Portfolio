"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CALENDAR_COPY } from "@/lib/calendar-copy";
import { LANGS, href, pagePath, isLang, type Lang } from "@/lib/i18n";
import { PORTFOLIO_COPY } from "@/lib/portfolio-copy";
import type { Translation } from "@/lib/content";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";

const NAVIGATION = ["home", "work", "week", "about", "offline", "contact"] as const;

export default function Header({ lang, nav }: { lang: Lang; nav: Translation["nav"] }) {
  const pathname = usePathname() ?? href(lang);
  const copy = PORTFOLIO_COPY[lang];

  return (
    <header className="shell top">
      <Link className="brand" href={href(lang)}><Brand /></Link>
      <nav aria-label={copy.nav}>
        {NAVIGATION.map((page) => {
          const target = href(lang, pagePath(page));
          return (
            <Link key={page} className={page === "contact" ? "nav-contact" : undefined}
              aria-current={pathname === target ? "page" : undefined} href={target}>
              {page === "week" ? CALENDAR_COPY[lang].nav : page === "offline" ? "Offline" : nav[page]}
            </Link>
          );
        })}
      </nav>
      <div className="tools">
        <select className="lang" aria-label={copy.lang} value={lang} onChange={(event) => {
          const next = event.target.value;
          if (!isLang(next)) return;
          // A full document navigation keeps the locale and early theme script in sync.
          const target = new URL(`/${next}${pathname.slice(3) || "/"}${window.location.hash}`, window.location.origin);
          window.location.assign(target.href);
        }}>
          {LANGS.map((code) => <option key={code} value={code}>{code.toUpperCase()}</option>)}
        </select>
        <ThemeToggle lightLabel={copy.light} darkLabel={copy.dark} />
        <Link className="pill slim contact-top" href={href(lang, "contact")}
          aria-current={pathname === href(lang, "contact") ? "page" : undefined}>
          {nav.contact} <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
