"use client";

import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { CALENDAR_COPY, weekLabels } from "@/lib/calendar-copy";
import {
  addDays, CATEGORIES, isCategory, isEventDate, MAX_DATE, MIN_DATE, monday, occursOn,
  readEvents, STORAGE_KEY, swissToday, validTimes, type CalendarEvent,
} from "@/lib/calendar";
import { PUBLIC_CALENDAR } from "@/lib/public-calendar";
import { PORTFOLIO_COPY } from "@/lib/portfolio-copy";
import type { Lang } from "@/lib/i18n";
import Dialog from "./Dialog";
import { CalendarChip } from "./CalendarChip";

const LOCALES = { de: "de-CH", en: "en-GB", it: "it-CH" };
const EXAMPLES = [
  [0, "work", "08:30", "17:00"],
  [1, "school", "08:00", "15:30"],
  [1, "training", "18:00", "19:30"],
  [2, "work", "08:30", "17:00"],
  [3, "school", "08:00", "16:00"],
  [4, "work", "08:30", "17:00"],
  [5, "training", "10:00", "11:30"],
] as const;

type Entry = { event: CalendarEvent; editable: boolean; key: string };
type Editor = { event?: CalendarEvent; trigger: HTMLButtonElement };

export default function WeekCalendar({ lang, initialToday, initialLabels }: {
  lang: Lang; initialToday: string; initialLabels: ReturnType<typeof weekLabels>;
}) {
  const copy = CALENDAR_COPY[lang];
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState(initialToday);
  const [week, setWeek] = useState(monday(initialToday));
  const [personal, setPersonal] = useState<CalendarEvent[] | null>(null);
  const [persistent, setPersistent] = useState(true);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [status, setStatus] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function initialise() {
      const date = swissToday();
      setToday(date);
      setWeek(monday(date));
      setReady(true);
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        setPersonal(readEvents(raw));
      } catch {
        setPersistent(false);
      }
    }
    function sync(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) setPersonal(readEvents(event.newValue));
    }
    const id = window.setTimeout(initialise, 0);
    window.addEventListener("storage", sync);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const demo = personal === null && PUBLIC_CALENDAR.length === 0;
  const entries: Entry[] = [
    ...PUBLIC_CALENDAR.map((event) => ({ event, editable: false, key: `public-${event.id}` })),
    ...(personal ?? []).map((event) => ({ event, editable: true, key: `local-${event.id}` })),
  ];
  if (demo) {
    EXAMPLES.forEach(([offset, category, start, end]) => {
      const id = `example-${offset}-${category}`;
      entries.push({
        key: id, editable: false,
        event: { id, name: copy.exampleNames[category], date: addDays(week, offset), start, end, category, recurring: false },
      });
    });
  }

  const days = Array.from({ length: 7 }, (_, index) => addDays(week, index));
  // Keep the build's labels for hydration. Browser and build ICU versions may use different typography.
  const labels = ready ? weekLabels(lang, week) : initialLabels;

  function openEditor(event: MouseEvent<HTMLButtonElement>, entry?: CalendarEvent) {
    setEditor({ trigger: event.currentTarget, event: entry });
  }

  function closeEditor(focusAdd = false) {
    setEditor(null);
    const trigger = editor?.trigger;
    (focusAdd || !trigger?.isConnected ? addButton.current : trigger)?.focus({ preventScroll: true });
  }

  function update(id: string, saved?: CalendarEvent) {
    const change = (events: CalendarEvent[] | null) => [
      ...(events ?? []).filter((event) => event.id !== id),
      ...(saved ? [saved] : []),
    ];
    let updated = change(personal);
    try {
      if (persistent) {
        updated = change(readEvents(localStorage.getItem(STORAGE_KEY)));
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setPersistent(true);
    } catch {
      setPersistent(false);
    }
    setPersonal(updated);
    const changesWeek = saved && !days.some((day) => occursOn(saved, day));
    if (changesWeek) setWeek(monday(saved.date));
    setStatus(saved ? copy.saved : copy.removed);
    closeEditor(!saved || Boolean(changesWeek));
  }

  return (
    <>
      <section className="week-hero" aria-labelledby="week-title">
        <div><h1 id="week-title">{copy.title}</h1><p>{copy.lead}</p></div>
        <button ref={addButton} className="pill bright" type="button" onClick={(event) => openEditor(event)} aria-haspopup="dialog">
          <span aria-hidden="true">+</span> {copy.add}
        </button>
      </section>
      <section className="calendar" aria-labelledby="calendar-range">
        <header className="calendar-bar">
          <div className="calendar-range">
            <button className="round" type="button" aria-label={copy.back} onClick={() => setWeek(addDays(week, -7))}>‹</button>
            <h2 id="calendar-range" aria-live="polite">{labels.range}</h2>
            <button className="round" type="button" aria-label={copy.next} onClick={() => setWeek(addDays(week, 7))}>›</button>
          </div>
          <button className="pill secondary calendar-today" type="button" onClick={() => {
            const date = swissToday();
            setToday(date);
            setWeek(monday(date));
          }}>{copy.today}</button>
        </header>
        <div className="calendar-key">
          {CATEGORIES.map((category) => <CalendarChip key={category} category={category} label={copy.categories[category]} />)}
          {demo && <span className="calendar-demo">{copy.demo}</span>}
        </div>
        <div className="calendar-days">
          {days.map((day, index) => {
            const events = entries.filter(({ event }) => occursOn(event, day)).sort((a, b) =>
              a.event.start.localeCompare(b.event.start) || a.event.name.localeCompare(b.event.name, LOCALES[lang]));
            return (
              <section className={`calendar-day${day === today ? " calendar-day-today" : ""}`} key={day} aria-labelledby={`day-${day}`}>
                <header className="calendar-day-head">
                  <h3 id={`day-${day}`}>{labels.weekdays[index]}</h3>
                  <time dateTime={day} aria-current={day === today ? "date" : undefined}>{Number(day.slice(-2))}</time>
                </header>
                <div className="calendar-events">
                  {events.length ? events.map(({ event, editable, key }) => {
                    const className = `calendar-event event-${event.category}`;
                    const body = <>
                      <span className="event-time">{event.start}–{event.end}{event.recurring &&
                        <> <span aria-hidden="true" title={copy.repeatLabel}>↻</span><span className="srOnly">{copy.repeatLabel}</span></>}
                      </span>
                      <strong>{event.name}</strong><CalendarChip category={event.category} label={copy.categories[event.category]} />
                    </>;
                    return editable ? (
                      <button type="button" key={key} className={className} aria-haspopup="dialog"
                        onClick={(click) => openEditor(click, event)}>{body}</button>
                    ) : <div key={key} className={className}>{body}</div>;
                  }) : <p className="calendar-empty">{copy.empty}</p>}
                </div>
              </section>
            );
          })}
        </div>
        <p className="calendar-note">{persistent ? copy.local : copy.unavailable}</p>
        <p className="srOnly" role="status">{status}</p>
      </section>
      {editor && <EventEditor lang={lang} event={editor.event} date={days.includes(today) ? today : week}
        onClose={() => closeEditor()} onSave={(event) => update(event.id, event)} onDelete={(id) => update(id)} />}
    </>
  );
}

function EventEditor({ lang, event, date, onClose, onSave, onDelete }: {
  lang: Lang; event?: CalendarEvent; date: string;
  onClose: () => void; onSave: (event: CalendarEvent) => void; onDelete: (id: string) => void;
}) {
  const copy = CALENDAR_COPY[lang];
  const [error, setError] = useState("");
  const [recurring, setRecurring] = useState(event?.recurring ?? false);

  function submit(submission: FormEvent<HTMLFormElement>) {
    submission.preventDefault();
    const form = submission.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name")).trim();
    const date = String(fields.get("date"));
    const category = fields.get("category");
    const start = String(fields.get("start"));
    const end = String(fields.get("end"));
    const report = (field: string, message: string) => {
      setError(message);
      form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
    };
    if (!name) return report("name", copy.invalidName);
    if (!isEventDate(date)) return report("date", copy.invalidDate);
    if (!isCategory(category)) return report("category", copy.invalidCategory);
    if (!validTimes(start, end)) return report(!start ? "start" : "end", copy.invalidTime);
    onSave({ id: event?.id ?? globalThis.crypto.randomUUID(), name, date, category, start, end, recurring });
  }

  return (
    <Dialog title={event ? copy.edit : copy.add} label={copy.title} closeLabel={PORTFOLIO_COPY[lang].close}
      onClose={onClose} initialFocus='input[name="name"]' className="calendar-dialog">
      {event?.recurring && <p>{copy.allWeeks}</p>}
      <form noValidate onSubmit={submit} onInput={() => setError("")}>
        <label className="field">{copy.name}<input name="name" defaultValue={event?.name} maxLength={100} required /></label>
        <div className="calendar-form-row">
          <label className="field">{recurring ? copy.firstDate : copy.date}
            <input name="date" type="date" min={MIN_DATE} max={MAX_DATE} defaultValue={event?.date ?? date} required />
          </label>
          <label className="field">{copy.category}
            <select name="category" defaultValue={event?.category ?? "work"}>
              {CATEGORIES.map((category) => <option key={category} value={category}>{copy.categories[category]}</option>)}
            </select>
          </label>
        </div>
        <div className="calendar-form-row">
          <label className="field">{copy.start}<input type="time" name="start" defaultValue={event?.start ?? "08:00"} required /></label>
          <label className="field">{copy.end}<input type="time" name="end" defaultValue={event?.end ?? "09:00"} required /></label>
        </div>
        <label className="calendar-check">
          <input type="checkbox" name="recurring" checked={recurring} onChange={(change) => setRecurring(change.target.checked)} />{copy.recurring}
        </label>
        <p className="formStatus" data-tone="error" role="alert">{error}</p>
        <div className="actions">
          <button className="pill" type="submit">{copy.save}</button>
          {event && <button className="pill secondary" type="button" onClick={() => onDelete(event.id)}>{copy.remove}</button>}
        </div>
      </form>
    </Dialog>
  );
}
