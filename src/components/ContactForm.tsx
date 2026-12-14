"use client";

import { useState } from "react";
import { EDITORIAL, type Translation } from "@/lib/content";
import type { Lang } from "@/lib/i18n";

type Status = { tone: "ok" | "error"; text: string } | null;

/**
 * Posts to sendMail.php, which ships beside the static export. The endpoint
 * answers with JSON so the page can stay put instead of doing a full redirect.
 */
export default function ContactForm({ t, lang }: { t: Translation["contact"]; lang: Lang }) {
  const [status, setStatus] = useState<Status>(null);
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState("");
  const copy = EDITORIAL[lang];

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    const firstInvalid = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")]
      .find((field) => !field.validity.valid || !field.value.trim());
    if (firstInvalid) {
      setInvalid(firstInvalid.name);
      setStatus({ tone: "error", text: copy.formInvalid });
      firstInvalid.focus();
      return;
    }
    setInvalid("");
    setBusy(true);
    setStatus(null);

    try {
      const res = await fetch("/sendMail.php", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setStatus({ tone: "error", text: res.status === 422 ? copy.formInvalid : copy.formError });
        return;
      }

      setStatus({ tone: "ok", text: copy.formSuccess });
      form.reset();
    } catch {
      setStatus({
        tone: "error",
        text: copy.formError,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="tile tilePad form" onSubmit={onSubmit} noValidate onInput={() => {
      setInvalid("");
      if (status?.tone === "error") setStatus(null);
    }}>
      <label className="field">
        <span className="fieldLabel">{t.name}</span>
        <input className="input" name="name" autoComplete="name" aria-invalid={invalid === "name" || undefined} required placeholder={t.namePh} />
      </label>
      <label className="field">
        <span className="fieldLabel">{t.email}</span>
        <input className="input" name="email" type="email" autoComplete="email" aria-invalid={invalid === "email" || undefined} required placeholder={t.emailPh} />
      </label>
      <label className="field">
        <span className="fieldLabel">{t.message}</span>
        <textarea
          className="textarea"
          name="message"
          rows={5}
          maxLength={4000}
          aria-invalid={invalid === "message" || undefined}
          required
          placeholder={t.messagePh}
        />
      </label>
      <button className="btn btnPrimary" style={{ marginTop: 4, padding: 14 }} disabled={busy}>
        {t.send}
      </button>
      {status && (
        <p className="formStatus" data-tone={status.tone} role="status">
          {status.text}
        </p>
      )}
      <span className="formNote">{t.note}</span>
    </form>
  );
}
