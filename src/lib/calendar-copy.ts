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
    invalidDate: "Gib ein gültiges Datum ein.", invalidCategory: "Wähle eine Kategorie.",
    nav:"Woche", title:"Meine Woche", lead:"Ausbildung, Berufsmaturität und Karate in einer Übersicht.",
    categories:{work:"Lehre",school:"Schule",training:"Training",other:"Sonstiges"},
    back:"Vorherige Woche",next:"Nächste Woche",today:"Diese Woche",add:"Termin hinzufügen",
    empty:"Keine Termine",demo:"Beispielwoche mit fiktiven Zeiten",local:"Deine Einträge werden in diesem Browser gespeichert.",
    unavailable:"Der Browser kann Termine hier nur bis zum Schliessen der Seite behalten.",
    date:"Datum",firstDate:"Erster Termin",start:"Von",end:"Bis",name:"Titel",category:"Kategorie",
    recurring:"Wöchentlich wiederholen",edit:"Termin bearbeiten",save:"Termin speichern",remove:"Termin löschen",
    invalidTime:"Die Endzeit muss nach der Startzeit liegen.",invalidName:"Gib dem Termin einen Titel.",
    saved:"Termin gespeichert",removed:"Termin gelöscht",allWeeks:"Änderungen gelten für die gesamte Terminserie.",
    repeatLabel:"Wöchentlich",exampleNames:{work:"Arbeit bei Sunrise",school:"Berufsmaturität",training:"Karate im Dojo"},
    homeTitle:"Lehre, Schule und Training",homeLink:"Zur Wochenübersicht"
  },
  en: {
    invalidDate: "Enter a valid date.", invalidCategory: "Choose a category.",
    nav:"Week", title:"My week", lead:"Apprenticeship, school and karate in one schedule.",
    categories:{work:"Work",school:"School",training:"Training",other:"Other"},
    back:"Previous week",next:"Next week",today:"This week",add:"Add event",
    empty:"No events",demo:"Example week with fictional times",local:"Your events are stored in this browser.",
    unavailable:"This browser can only keep events until the page closes.",
    date:"Date",firstDate:"First event",start:"From",end:"To",name:"Title",category:"Category",
    recurring:"Repeat weekly",edit:"Edit event",save:"Save event",remove:"Delete event",
    invalidTime:"End time must be after start time.",invalidName:"Enter an event title.",
    saved:"Event saved",removed:"Event deleted",allWeeks:"Changes apply to the entire recurring series.",
    repeatLabel:"Weekly",exampleNames:{work:"Work at Sunrise",school:"Vocational school",training:"Karate at the dojo"},
    homeTitle:"Work, school and training",homeLink:"Open weekly schedule"
  },
  it: {
    invalidDate: "Inserisci una data valida.", invalidCategory: "Scegli una categoria.",
    nav:"Settimana", title:"La mia settimana", lead:"Apprendistato, scuola e karate in un unico calendario.",
    categories:{work:"Lavoro",school:"Scuola",training:"Allenamento",other:"Altro"},
    back:"Settimana precedente",next:"Settimana successiva",today:"Questa settimana",add:"Aggiungi evento",
    empty:"Nessun evento",demo:"Settimana di esempio con orari fittizi",local:"Gli eventi sono salvati in questo browser.",
    unavailable:"Il browser può conservare gli eventi solo fino alla chiusura della pagina.",
    date:"Data",firstDate:"Primo evento",start:"Dalle",end:"Alle",name:"Titolo",category:"Categoria",
    recurring:"Ripeti ogni settimana",edit:"Modifica evento",save:"Salva evento",remove:"Elimina evento",
    invalidTime:"L’orario di fine deve seguire quello di inizio.",invalidName:"Inserisci il titolo dell’evento.",
    saved:"Evento salvato",removed:"Evento eliminato",allWeeks:"Le modifiche si applicano all’intera serie.",
    repeatLabel:"Settimanale",exampleNames:{work:"Lavoro presso Sunrise",school:"Maturità professionale",training:"Karate nel dojo"},
    homeTitle:"Lavoro, scuola e allenamento",homeLink:"Apri il calendario settimanale"
  }
};
