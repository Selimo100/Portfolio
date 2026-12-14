import type { Metadata } from "next";
import "@/styles/globals.css";

export const SITE_METADATA: Metadata = {
  metadataBase: new URL("https://mogicato.ch"),
  title: "Selina Mogicato",
  description:
    "Apprentice application developer in Zurich, building structured web and mobile software.",
  icons: {
    icon: { url: "/assets/images/Logo.png", type: "image/png" },
    shortcut: "/assets/images/Logo.png",
    apple: "/assets/images/favicon/apple-touch-icon.png",
  },
  manifest: "/assets/images/favicon/site.webmanifest",
};

/**
 * Applies the stored theme before first paint so the page never flashes the
 * wrong palette. Kept inline and tiny for that reason.
 */
const themeScript = `(function(){try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}})();`;

export default function Document({ lang, children }: { lang: string; children: React.ReactNode }) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
