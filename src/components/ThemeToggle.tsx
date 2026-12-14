"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function isDark() {
  return document.documentElement.dataset.theme === "dark";
}

export default function ThemeToggle({ lightLabel, darkLabel }: { lightLabel: string; darkLabel: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const label = dark ? lightLabel : darkLabel;

  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* The current document still reflects the choice. */
    }
  }

  return (
    <button type="button" className="icon" onClick={toggle} title={label} aria-label={label}>
      <span aria-hidden="true">{dark ? "☀" : "☾"}</span>
    </button>
  );
}
