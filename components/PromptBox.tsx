"use client";

import { useState } from "react";

export default function PromptBox({
  text,
  title,
  hint,
  copyLabel,
  copiedLabel,
}: {
  text: string;
  title: string;
  hint: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="promptbox">
      <header>
        <b>{title}</b>
        <span>{hint}</span>
        <button type="button" onClick={copy}>
          {copied ? copiedLabel : copyLabel}
        </button>
      </header>
      <pre dir="auto">{text}</pre>
    </div>
  );
}
