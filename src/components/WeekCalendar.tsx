"use client";

import { useEffect, useState } from "react";
import { CALENDAR_COPY, weekLabels } from "@/lib/calendar-copy";
import { addDays, CATEGORIES, monday, swissToday, WEEKDAYS } from "@/lib/calendar";
import { WEEKLY_SCHEDULE } from "@/lib/public-calendar";
import type { Lang } from "@/lib/i18n";
import { CalendarChip } from "./CalendarChip";

export default function WeekCalendar({ lang, initialToday, initialLabels }: {
  lang: Lang; initialToday: string; initialLabels: ReturnType<typeof weekLabels>;
}) {
  const copy = CALENDAR_COPY[lang];
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState(initialToday);
  const [week, setWeek] = useState(monday(initialToday));

  function showCurrentWeek() {
    const date = swissToday();
    setToday(date);
    setWeek(monday(date));
    setReady(true);
  }

  useEffect(() => {
    const id = window.setTimeout(showCurrentWeek, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Keep the build's labels for hydration. Browser and build ICU versions may use different typography.
  const labels = ready ? weekLabels(lang, week) : initialLabels;

  return (
    <>
      <section className="week-hero" aria-labelledby="week-title">
        <div><h1 id="week-title">{copy.title}</h1><p>{copy.lead}</p></div>
      </section>
      <section className="calendar" aria-labelledby="calendar-range">
        <header className="calendar-bar">
          <div className="calendar-range">
            <button className="round" type="button" aria-label={copy.back}
              onClick={() => setWeek((current) => addDays(current, -7))}>‹</button>
            <h2 id="calendar-range" aria-live="polite">{labels.range}</h2>
            <button className="round" type="button" aria-label={copy.next}
              onClick={() => setWeek((current) => addDays(current, 7))}>›</button>
          </div>
          <button className="pill secondary calendar-today" type="button" onClick={showCurrentWeek}>{copy.today}</button>
        </header>
        <div className="calendar-key">
          {CATEGORIES.map((category) => <CalendarChip key={category} category={category} label={copy.categories[category]} />)}
        </div>
        <div className="calendar-days">
          {WEEKDAYS.map((weekday, index) => {
            const day = addDays(week, index);
            const events = WEEKLY_SCHEDULE[weekday];
            return (
              <section className={`calendar-day${day === today ? " calendar-day-today" : ""}`} key={weekday} aria-labelledby={`day-${day}`}>
                <header className="calendar-day-head">
                  <h3 id={`day-${day}`}>{labels.weekdays[index]}</h3>
                  <time dateTime={day} aria-current={day === today ? "date" : undefined}>{Number(day.slice(-2))}</time>
                </header>
                <div className="calendar-events">
                  {events.length > 0 ? events.map((event) => {
                    const category = "start" in event ? "training" : event.kind === "work" ? "work" : "school";
                    const time = "start" in event ? event.start : "";
                    return (
                      <div className={`calendar-event event-${category}`} key={`${event.kind}-${time}`}>
                        {"start" in event && (
                          <span className="event-time">
                            <time dateTime={event.start}>{event.start}</time>–<time dateTime={event.end}>{event.end}</time>
                          </span>
                        )}
                        <strong>{copy.activities[event.kind]}</strong>
                        <CalendarChip category={category} label={copy.categories[category]} />
                      </div>
                    );
                  }) : <p className="calendar-empty">{copy.empty}</p>}
                </div>
              </section>
            );
          })}
        </div>
        <p className="calendar-note">{copy.note}</p>
      </section>
    </>
  );
}
