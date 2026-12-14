"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { EDITORIAL, type Translation } from "@/lib/content";
import type { Lang } from "@/lib/i18n";

const PhoneSimulator = dynamic(() => import("./PhoneSimulator"), { ssr: false });

export default function PocketPortfolio({ lang, t }: {
  lang: Lang;
  t: Pick<Translation, "phone" | "filters" | "nav" | "ui" | "launch">;
}) {
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  return (
    <section className="tile tilePad pocketPortfolio" aria-labelledby="pocket-title">
      <div>
        <h2 id="pocket-title">{t.phone.eyebrow}</h2>
        <p>{t.phone.blurb}</p>
        <button className="btn btnGhost" type="button" aria-expanded={open} aria-controls="pocket-simulator"
          onClick={() => {
            setOpen(!open);
            setStarted(true);
          }}
        >
          {open ? EDITORIAL[lang].hidePocket : EDITORIAL[lang].openPocket}
        </button>
      </div>
      <div className="pocketScreen" id="pocket-simulator" hidden={!open}>
        {started && <PhoneSimulator lang={lang} t={t} />}
      </div>
    </section>
  );
}
