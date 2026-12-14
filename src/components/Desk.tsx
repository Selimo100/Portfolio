"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { href, type Lang } from "@/lib/i18n";
import { PORTFOLIO_COPY } from "@/lib/portfolio-copy";
import { ARCADE_PATH } from "@/lib/minigame";
import ProfileRecovery from "./minigame/ProfileRecovery";
import Dialog from "./Dialog";
import SectionHeading from "./SectionHeading";

export default function Desk({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const copy = PORTFOLIO_COPY[lang];
  return (
    <section className="section" aria-labelledby="desk-title">
      <SectionHeading id="desk-title" title={copy.desk} />
      <div className="desk-grid">
        <Link className="desk-card" href={`${href(lang, "work")}#pocket`}>
          <DeskObject kind="pocket" label="Pocket Portfolio" />
        </Link>
        <button className="desk-card" type="button" ref={trigger} onClick={() => setOpen(true)} aria-haspopup="dialog">
          <DeskObject kind="files" label={copy.recovery} />
        </button>
        <a className="desk-card" href={ARCADE_PATH} target="_blank" rel="noreferrer">
          <DeskObject kind="arcade" label="Arcade" />
        </a>
      </div>
      {open && (
        <Dialog title={copy.recovery} closeLabel={copy.close} className="recovery-dialog" onClose={() => {
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }}>
          <ProfileRecovery lang={lang} />
        </Dialog>
      )}
    </section>
  );
}

const OBJECTS = { pocket: "phone", files: "disk", arcade: "pad" } as const;

function DeskObject({ kind, label }: { kind: keyof typeof OBJECTS; label: string }) {
  return (
    <>
      <span className={`desk-art desk-${kind}`} aria-hidden="true">
        <span className={`desk-object object-${OBJECTS[kind]}`}>
          {kind === "pocket" && <><i /><i /><i /><i /></>}
        </span>
      </span>
      <span className="desk-label">{label} <span aria-hidden="true">↗</span></span>
    </>
  );
}
