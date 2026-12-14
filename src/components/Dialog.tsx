"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls]";

export default function Dialog({
  title, label, closeLabel, onClose, children, initialFocus, className = "",
}: {
  title: string;
  label?: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
  initialFocus?: string;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || element.open) return;
    element.showModal();
    const initial = initialFocus ? element.querySelector<HTMLElement>(initialFocus) : null;
    (initial ?? closeButton.current)?.focus({ preventScroll: true });
  }, [initialFocus]);

  function dismiss() {
    dialog.current?.querySelectorAll<HTMLMediaElement>("video, audio").forEach((media) => media.pause());
    dialog.current?.close();
    onClose();
  }

  return (
    <dialog ref={dialog} className={`site-dialog ${className}`} aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const items = [...event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)]
          .filter((item) => item.getClientRects().length > 0);
        const first = items[0];
        const last = items.at(-1);
        if (document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }}>
      <div className="dialog-inner">
        <div className="dialog-bar">
          <span className="mono">{label}</span>
          <button className="round" type="button" ref={closeButton} onClick={dismiss} aria-label={closeLabel}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="dialog-content">
          <h2 id={titleId}>{title}</h2>
          {children}
        </div>
      </div>
    </dialog>
  );
}
