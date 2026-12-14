import { addDays, dateFromKey } from "./calendar";
import type { Lang } from "./i18n";

const LOCALES = { de: "de-CH", en: "en-GB", it: "it-CH" };

export function weekLabels(lang: Lang, week: string) {
  const range = new Intl.DateTimeFormat(LOCALES[lang], {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).formatRange(dateFromKey(week), dateFromKey(addDays(week, 6)));
  const weekday = new Intl.DateTimeFormat(LOCALES[lang], { weekday: "long", timeZone: "UTC" });
  return {
    range,
    weekdays: Array.from({ length: 7 }, (_, index) => weekday.format(dateFromKey(addDays(week, index)))),
  };
}

export const CALENDAR_COPY = {
  de: {
    nav: "Woche",
    title: "Meine Woche",
    lead: "Ausbildung, Berufsmaturität und Karate in einer Übersicht.",
    categories: { work: "Lehre", school: "Schule", training: "Training" },
    activities: { work: "Arbeit bei Sunrise", school: "Schule", bms: "Berufsmaturität", coaching: "Training leiten", training: "Eigenes Training" },
    back: "Vorherige Woche",
    next: "Nächste Woche",
    today: "Diese Woche",
    empty: "Keine Termine",
    note: "Der Plan wiederholt sich wöchentlich. Alle Zeiten sind in Schweizer Ortszeit angegeben.",
    homeTitle: "Lehre, Schule und Training",
    homeLink: "Zur Wochenübersicht",
  },
  en: {
    nav: "Week",
    title: "My week",
    lead: "Apprenticeship, school and karate in one schedule.",
    categories: { work: "Work", school: "School", training: "Training" },
    activities: { work: "Work at Sunrise", school: "School", bms: "Vocational Baccalaureate (BMS)", coaching: "Coaching karate", training: "My karate training" },
    back: "Previous week",
    next: "Next week",
    today: "This week",
    empty: "No events",
    note: "This schedule repeats every week. All times are in Swiss local time.",
    homeTitle: "Work, school and training",
    homeLink: "Open weekly schedule",
  },
  it: {
    nav: "Settimana",
    title: "La mia settimana",
    lead: "Apprendistato, scuola e karate in un unico calendario.",
    categories: { work: "Lavoro", school: "Scuola", training: "Allenamento" },
    activities: { work: "Lavoro presso Sunrise", school: "Scuola", bms: "Maturità professionale", coaching: "Insegno karate", training: "Il mio allenamento di karate" },
    back: "Settimana precedente",
    next: "Settimana successiva",
    today: "Questa settimana",
    empty: "Nessun evento",
    note: "Il programma si ripete ogni settimana. Tutti gli orari sono indicati nell’ora locale svizzera.",
    homeTitle: "Lavoro, scuola e allenamento",
    homeLink: "Apri il calendario settimanale",
  },
};
