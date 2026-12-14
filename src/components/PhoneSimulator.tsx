"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ORDERED_PROJECTS, type Translation } from "@/lib/content";
import { href, type Lang } from "@/lib/i18n";
import { ProjectDetailsButton } from "./ProjectDialogs";

type Copy = Pick<Translation, "phone" | "nav">;

type Screen = "lock" | "home";

/** How far (px) a drag has to travel upwards before it counts as a swipe. */
const SWIPE_PX = 36;

/**
 * App icons, cut from each project's own artwork (public/assets/images/icons).
 * `pad` insets logos that need breathing room; photos and full icons fill the tile.
 */
const ICONS: Record<string, { src: string; bg: string; pad?: boolean }> = {
  momento: { src: "momento.png", bg: "#e6f0ee" },
  homelab: { src: "homelab.png", bg: "#223447" },
  vibra: { src: "vibra.svg", bg: "#101011" },
  yumigo: { src: "yumigo.png", bg: "#ffffff" },
  work: { src: "work.png", bg: "linear-gradient(145deg, #16283a, #0a0e13)", pad: true },
  kaisho: { src: "kaisho.png", bg: "#ffffff", pad: true },
  rummy: { src: "rummy.png", bg: "#4fa587" },
};

const DOCK = ["about", "stack", "offline", "contact"] as const;

/** A project's icon, or a lettered tile in the site accent when it has none yet. */
function AppIcon({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const icon = ICONS[id];
  return (
    <span
      className={`phoneAppIcon ${className}`}
      style={{ background: icon?.bg ?? "linear-gradient(145deg, #8ecae6, #155570)" }}
      data-pad={icon?.pad ?? false}
      aria-hidden="true"
    >
      {icon ? <Image src={`/assets/images/icons/${icon.src}`} alt="" width={64} height={64} draggable={false} /> : name.charAt(0)}
    </span>
  );
}

function locale(lang: Lang) {
  return lang === "en" ? "en-GB" : `${lang}-CH`;
}

export default function PhoneSimulator({ lang, t }: { lang: Lang; t: Copy }) {
  const [screen, setScreen] = useState<Screen>("home");
  const unlock = () => setScreen("home");
  const [now, setNow] = useState<Date | null>(null);
  const [battery, setBattery] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 10_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  // Chromium exposes the real battery; elsewhere the indicator just reads full.
  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number }> };
    nav.getBattery?.().then((b) => setBattery(Math.round(b.level * 100))).catch(() => {});
  }, []);

  const swipe = useSwipeUp(unlock);

  const time = now
    ? new Intl.DateTimeFormat(locale(lang), { hour: "2-digit", minute: "2-digit", hour12: false }).format(now)
    : "";
  const date = now
    ? new Intl.DateTimeFormat(locale(lang), { weekday: "long", day: "numeric", month: "long" }).format(now)
    : "";

  return (
    <div className="phone" role="region" aria-label={t.phone.label}>
      <button type="button" className="phoneSide phoneSidePower" onClick={() => setScreen("lock")} aria-label={t.phone.lock} />
      <span className="phoneSide phoneSideVolUp" aria-hidden="true" />
      <span className="phoneSide phoneSideVolDown" aria-hidden="true" />

      <div className="phoneScreen">
        <div className="phoneWallpaper" data-blur={screen === "home"} aria-hidden="true" />
        <div className="phoneIsland" aria-hidden="true" />

        <div className="phoneStatus" aria-hidden="true">
          <span className="phoneStatusTime">{screen === "lock" ? "" : time}</span>
          <span className="phoneStatusIcons">
            <SignalIcon />
            <WifiIcon />
            <span className="phoneBattery" title={battery === null ? undefined : `${battery}%`}>
              <span style={{ width: `${battery ?? 100}%` }} />
            </span>
          </span>
        </div>

        {screen === "lock" ? (
          <div className="phoneLock" {...swipe} >
            <p className="phoneLockDate">{date}</p>
            <p className="phoneLockTime">{time}</p>
            <div className="phoneLockNote">
              <AppIcon id="work" name="Selina" className="phoneLockNoteIcon" />
              <span>
                <strong>Selina Mogicato</strong>
                <span>{t.phone.title}</span>
              </span>
            </div>
            <button type="button" className="phoneLockHint" onClick={unlock}>
              {t.phone.unlock}
            </button>
          </div>
        ) : (
          <div className="phoneHome">
            <div className="phoneWidget">
              <span className="phoneWidgetDay">{date}</span>
              <span className="phoneWidgetTime">{time}</span>
              <span className="phoneWidgetSub">
                {ORDERED_PROJECTS.length} · {t.phone.widget}
              </span>
            </div>

            <ul className="phoneGrid">
              {ORDERED_PROJECTS.map((p) => (
                <li key={p.id}>
                  <ProjectDetailsButton className="phoneApp" id={p.id}>
                    <AppIcon id={p.id} name={p.name} />
                    <span className="phoneAppName">{p.name.replace(/ (App|Website)$/, "")}</span>
                  </ProjectDetailsButton>
                </li>
              ))}
            </ul>

            <div className="phoneDock">
              {DOCK.map((page) => (
                <Link key={page} href={href(lang, page)} className="phoneDockApp" aria-label={page === "offline" ? "Offline" : t.nav[page]}>
                  <span className="phoneAppIcon phoneDockIcon" aria-hidden="true">
                    <DockIcon page={page} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {screen === "lock" ? (
          <button type="button" className="phoneHomeBar" aria-label={t.phone.unlock} onClick={unlock} {...swipe}><span /></button>
        ) : <span className="phoneHomeBar" aria-hidden="true"><span /></span>}
      </div>
    </div>
  );
}

/**
 * Pointer handlers that call `onSwipe` when a drag travels far enough upwards.
 * Taps are left to the element's own click handler.
 */
function useSwipeUp(onSwipe: () => void) {
  const start = useRef<number | null>(null);
  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      start.current = event.clientY;
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      if (start.current !== null && start.current - event.clientY > SWIPE_PX) onSwipe();
      start.current = null;
    },
    onPointerCancel() {
      start.current = null;
    },
  };
}

function SignalIcon() {
  return (
    <svg viewBox="0 0 18 12" width="18" height="12" fill="currentColor">
      <rect x="0" y="8" width="3" height="4" rx="1" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
      <rect x="10" y="3" width="3" height="9" rx="1" />
      <rect x="15" y="0" width="3" height="12" rx="1" />
    </svg>
  );
}

function WifiIcon() {
  return (
    <svg viewBox="0 0 16 12" width="16" height="12" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
      <path d="M1.5 4.2a9.5 9.5 0 0 1 13 0" />
      <path d="M4 7a5.8 5.8 0 0 1 8 0" />
      <circle cx="8" cy="10" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function DockIcon({ page }: { page: (typeof DOCK)[number] }) {
  const common = { viewBox: "0 0 24 24", width: "56%", height: "56%", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (page) {
    case "about":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
        </svg>
      );
    case "stack":
      return (
        <svg {...common}>
          <path d="M12 3 3 8l9 5 9-5-9-5Z" />
          <path d="m3 13 9 5 9-5" />
        </svg>
      );
    case "offline":
      return (
        <svg {...common}>
          <path d="M4 9h16l-2 3H6L4 9Z" />
          <path d="M10 12l-2 8M14 12l2 8" />
        </svg>
      );
    case "contact":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="m4 7 8 6 8-6" />
        </svg>
      );
  }
}
