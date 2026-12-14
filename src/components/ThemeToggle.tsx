"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function isLight() {
  return document.documentElement.dataset.theme === "light";
}

export default function ThemeToggle({ label }: { label: string }) {
  const light = useSyncExternalStore(subscribe, isLight, () => false);

  function toggle() {
    const next = light ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* The current document still reflects the choice. */
    }
  }

  return (
    <button type="button" className="iconBtn" onClick={toggle} title={label} aria-label={label} aria-pressed={light}>
      <span aria-hidden="true">{light ? "☀" : "☾"}</span>
    </button>
  );
}
