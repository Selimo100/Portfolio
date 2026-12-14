"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { OFFLINE_COPY } from "@/lib/music";

function playlistId(value: string) {
  try {
    const url = new URL(value);
    if (url.origin !== "https://open.spotify.com") return null;
    return /^\/(?:intl-[a-z-]+\/)?playlist\/([a-zA-Z0-9]{22})\/?$/.exec(url.pathname)?.[1] ?? null;
  } catch {
    return null;
  }
}

export default function SpotifyPlaylist({ lang, url }: { lang: Lang; url: string }) {
  const id = playlistId(url);
  const copy = OFFLINE_COPY[lang];
  const container = useRef<HTMLDivElement>(null);
  const [wideEnough, setWideEnough] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWideEnough(entry.contentRect.width >= 280));
    observer.observe(element);
    return () => observer.disconnect();
  }, [id]);

  if (!id) return null;
  return (
    <article className="panel" aria-labelledby="playlist-heading">
      <h3 id="playlist-heading">{copy.playlist}</h3>
      <div className="playlist-player" ref={container}>
        <div className="actions">
          <a className="pill" href={`https://open.spotify.com/playlist/${id}`} target="_blank" rel="noreferrer">
            {copy.open} <span aria-hidden="true">↗</span>
          </a>
          {wideEnough && <button type="button" className="pill secondary" aria-expanded={show}
            aria-controls={show ? "playlist-embed" : undefined}
            onClick={() => setShow(!show)}>{show ? copy.hideEmbed : copy.embed}</button>}
        </div>
        {wideEnough && show && (
          <iframe id="playlist-embed" title={`Spotify · ${copy.playlist}`}
            src={`https://open.spotify.com/embed/playlist/${id}`} height={352} loading="lazy"
            allow="encrypted-media; clipboard-write; fullscreen; picture-in-picture" />
        )}
      </div>
    </article>
  );
}
