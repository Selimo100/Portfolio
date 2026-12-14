"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LangMenu from "./LangMenu";
import ThemeToggle from "./ThemeToggle";
import { href, type Lang } from "@/lib/i18n";
import { EDITORIAL, type Translation } from "@/lib/content";

const PRIMARY = ["work", "about", "contact"] as const;

export default function Header({ lang, nav }: { lang: Lang; nav: Translation["nav"] }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const pathname = usePathname() ?? href(lang);
  const rest = pathname.replace(/^\/[a-z]{2}/, "") || "/";
  const copy = EDITORIAL[lang];

  return (
    <header className="header">
      <div className="headerInner" onKeyDown={(event) => {
        if (event.key === "Escape" && open && !event.defaultPrevented) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}>
        <Link className="brand" href={href(lang)} onClick={() => setOpen(false)} aria-label="Selina Mogicato">
          <span className="brandMark" aria-hidden="true">
            <Image src="/assets/images/Logo.png" alt="" width={31} height={31} />
          </span>
          <span className="brandName">Selina Mogicato</span>
        </Link>

        <button type="button" className="iconBtn navToggle" ref={toggle} onClick={() => setOpen(!open)}
          aria-expanded={open} aria-controls="primary-navigation" aria-label={copy.mainNav}>
          <span aria-hidden="true">{open ? "×" : "☰"}</span>
        </button>

        <nav id="primary-navigation" className="nav" data-open={open} aria-label={copy.mainNav}>
          {PRIMARY.map((page) => {
            const target = href(lang, page);
            return (
              <Link key={page} className="navLink" href={target}
                aria-current={pathname === target ? "page" : undefined} onClick={() => setOpen(false)}>
                {nav[page]}
              </Link>
            );
          })}
        </nav>

        <div className="headerTools">
          <ThemeToggle label={copy.theme} />
          <LangMenu lang={lang} path={rest} label={copy.language} />
        </div>
      </div>
    </header>
  );
}
