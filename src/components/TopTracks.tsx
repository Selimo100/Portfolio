"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FALLBACK_ARTISTS, FALLBACK_TRACKS, type Artist, type Track } from "@/lib/content";
import type { Lang } from "@/lib/i18n";
import { OFFLINE_COPY } from "@/lib/music";

const SPOTIFY_ICON =
  "M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0m3.668 11.531a.5.5 0 0 1-.688.165c-1.885-1.151-4.258-1.412-7.053-.777a.5.5 0 0 1-.221-.976c3.058-.695 5.686-.397 7.795.891a.5.5 0 0 1 .167.697m.982-2.186a.624.624 0 0 1-.858.206c-2.158-1.327-5.447-1.712-7.999-.936a.625.625 0 0 1-.363-1.196c2.913-.884 6.534-.456 9.017 1.07a.625.625 0 0 1 .203.856m.084-2.278C10.147 5.53 5.88 5.387 3.41 6.137a.75.75 0 0 1-.435-1.436c2.837-.86 7.554-.694 10.544 1.015a.75.75 0 1 1-.785 1.305";
const LOCALES = { de: "de-CH", en: "en-GB", it: "it-CH" };
const VIEWS = ["tracks", "artists"] as const;
const RANGES = ["short_term", "medium_term"] as const;
type View = (typeof VIEWS)[number];
type Range = (typeof RANGES)[number];
type CacheKey = `${View}:${Range}`;
type Meta = { fetched_at: number | null; stale?: boolean };
type Item = { title: string; subtitle?: string; url?: string; image?: string };
type Result = { items: Item[]; meta: Meta | null };

const unavailable: Result = { items: [], meta: null };

function musicItem(entry: Track | Artist): Item {
  if ("title" in entry) {
    return { title: entry.title, subtitle: entry.artist, url: entry.url, image: entry.cover };
  }
  return { title: entry.name, url: entry.url, image: entry.image };
}

function safeSpotifyLink(url: string | undefined, suffix: string): string | undefined {
  if (!url) return undefined;
  try {
    const result = new URL(url);
    if (result.protocol === "https:" && (result.hostname === suffix || result.hostname.endsWith(`.${suffix}`))) {
      return result.href;
    }
  } catch {
    return undefined;
  }
}

export default function TopTracks({ lang }: { lang: Lang }) {
  const [view, setView] = useState<View>("tracks");
  const [range, setRange] = useState<Range>("short_term");
  const [cache, setCache] = useState<Partial<Record<CacheKey, Result>>>({});
  const copy = OFFLINE_COPY[lang];
  const key = `${view}:${range}` as const;
  const result = cache[key];

  useEffect(() => {
    if (result) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`/spotify-top.php?type=${view}&range=${range}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Spotify feed unavailable");
        const data = await response.json();
        if (controller.signal.aborted) return;
        const list = Array.isArray(data[view]) ? (data[view] as (Track | Artist)[]) : [];
        const meta = data[`${view}_meta`] as Meta | undefined;
        setCache((previous) => ({
          ...previous,
          [key]: { items: list.map(musicItem).filter((item) => item.title).slice(0, 5), meta: meta ?? null },
        }));
      } catch {
        if (!controller.signal.aborted) setCache((previous) => ({ ...previous, [key]: unavailable }));
      }
    }
    void load();
    return () => controller.abort();
  }, [key, range, result, view]);

  const snapshot = typeof result?.meta?.fetched_at === "number" && result.meta.fetched_at > 0;
  const useSelection = Boolean(result && !snapshot);
  const items = useSelection ? (view === "tracks" ? FALLBACK_TRACKS : FALLBACK_ARTISTS).map(musicItem) : result?.items ?? [];
  const timestamp = snapshot ? new Date(result!.meta!.fetched_at! * 1000) : null;
  const time = timestamp ? new Intl.DateTimeFormat(LOCALES[lang], {
    dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Zurich",
  }).format(timestamp) : null;

  return (
    <article className="panel" aria-labelledby="spotify-heading">
      <a className="music-attribution" href="https://open.spotify.com/" target="_blank" rel="noreferrer">
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={SPOTIFY_ICON} /></svg> Spotify
      </a>
      <h3 id="spotify-heading">On repeat</h3>
      <div className="music-controls">
        <div className="actions" role="group" aria-label={copy.view}>
          {VIEWS.map((item) => <button key={item} type="button" className="pill secondary" aria-pressed={view === item}
            onClick={() => setView(item)}>{copy[item]}</button>)}
        </div>
        <div className="actions" role="group" aria-label={copy.range}>
          {RANGES.map((item) => <button key={item} type="button" className="pill secondary" aria-pressed={range === item}
            onClick={() => setRange(item)}>{item === "short_term" ? copy.short : copy.medium}</button>)}
        </div>
      </div>
      <div role="status" className="music-meta">
        {!result ? copy.loading : timestamp && time ? (
          <>{result.meta?.stale ? copy.stale : copy.updated} <time dateTime={timestamp.toISOString()}>{time}</time>
            {!items.length && <div>{copy.empty}</div>}</>
        ) : <>{copy.unavailable} <strong>{copy.selected}</strong></>}
      </div>
      {items.length > 0 && <ol className="music-list">
        {items.map((item, index) => {
          const url = safeSpotifyLink(item.url, "open.spotify.com");
          const image = safeSpotifyLink(item.image, "scdn.co") ?? safeSpotifyLink(item.image, "spotifycdn.com");
          const contents = <>
            <span className="trackNum" aria-hidden="true">{index + 1}</span>
            <span className="trackCover music-placeholder" aria-hidden="true">
              {image && <Image src={image} alt="" fill sizes="52px" unoptimized
                onError={(event) => { event.currentTarget.hidden = true; }} />}
            </span>
            <span className="music-item-copy">
              <span className="trackTitle">{item.title}</span>
              {item.subtitle && <span className="trackArtist">{item.subtitle}</span>}
            </span>
          </>;
          return <li key={`${index}-${item.title}`}>
            {url ? <a className="trackRow" href={url} target="_blank" rel="noreferrer">{contents}</a> : <div className="trackRow">{contents}</div>}
          </li>;
        })}
      </ol>}
    </article>
  );
}
