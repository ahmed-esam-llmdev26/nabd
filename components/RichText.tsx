import type { ReactNode } from "react";

// Isolate Latin/digit runs (8B, 2.5D, 2000, MiniCPM-o, MOBIUS-1 …) so bidi
// keeps their internal order inside Arabic sentences.
const TOKEN = /([0-9\u0660-\u0669\u06F0-\u06F9A-Za-z][0-9\u0660-\u0669\u06F0-\u06F9A-Za-z._+\-/]*)/g;

export function rich(text: string | null | undefined): ReactNode {
  if (!text) return null;
  const parts = String(text).split(TOKEN);
  if (parts.length === 1) return parts[0];
  return parts.map((part, i) => (i % 2 === 1 ? <bdi key={i}>{part}</bdi> : part));
}

export default function RichText({ text }: { text: string | null | undefined }) {
  return <>{rich(text)}</>;
}
