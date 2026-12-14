import { notFound } from "next/navigation";
import WeekCalendar from "@/components/WeekCalendar";
import { CALENDAR_COPY, weekLabels } from "@/lib/calendar-copy";
import { monday, swissToday } from "@/lib/calendar";
import { LANGS, isLang } from "@/lib/i18n";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const copy = CALENDAR_COPY[isLang(lang) ? lang : "en"];
  return { title: `${copy.nav} · Selina Mogicato`, description: copy.lead };
}

export default async function WeekPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const today = swissToday();
  return <main className="shell"><WeekCalendar lang={lang} initialToday={today} initialLabels={weekLabels(lang, monday(today))} /></main>;
}
