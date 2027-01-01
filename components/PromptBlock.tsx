"use client";

import { useState } from "react";

/* Prompt block: header row with title, hint and a copy control; mono body. */
export default function PromptBlock({
  text,
  title,
  hint,
  copyLabel,
  copiedLabel,
  dir,
}: {
  text: string;
  title: string;
  hint: string;
  copyLabel: string;
  copiedLabel: string;
  dir?: "rtl" | "ltr";
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section className="promptbox">
      <header>
        <b>{title}</b>
        <span>{hint}</span>
        <button type="button" onClick={copy} aria-live="polite">
          {copied ? copiedLabel : copyLabel}
        </button>
      </header>
      <pre dir={dir ?? "ltr"}>{text}</pre>
    </section>
  );
}
