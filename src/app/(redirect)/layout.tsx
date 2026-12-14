import Document, { SITE_METADATA } from "../document";
import { DEFAULT_LANG } from "@/lib/i18n";

export const metadata = SITE_METADATA;

export default function RedirectLayout({ children }: { children: React.ReactNode }) {
  return <Document lang={DEFAULT_LANG}>{children}</Document>;
}
