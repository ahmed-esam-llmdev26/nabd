import type { Lang, Post } from "./types";
import { t } from "./i18n";

/*
  One place that decides what a post says in a given language.
  Switching language swaps the content, not only the chrome: every field
  falls back to the other language only while a translation does not exist.
*/

export type Content = { title: string; summary: string; body: string; prompt: string };

function pick(primary: string | null | undefined, fallback: string | null | undefined): string {
  const first = (primary ?? "").trim();
  return first || (fallback ?? "").trim();
}

export function content(post: Post, lang: Lang): Content {
  const en = {
    title: pick(post.title_en, post.title),
    summary: pick(post.summary_en, post.summary),
    body: pick(post.body_en, post.body),
    prompt: pick(post.prompt_en, post.prompt),
  };
  if (lang === "en") return en;
  return {
    title: pick(post.title, post.title_en),
    summary: pick(post.summary, post.summary_en),
    body: pick(post.body, post.body_en),
    prompt: pick(post.prompt, post.prompt_en),
  };
}

export function paragraphs(body: string): string[] {
  return body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export type Fact = { key: string; label: string; value: string };

/* Facts row: license, size, Arabic support, type — in that order.
   Size and Arabic support appear only where the post itself states them. */
export function facts(post: Post, lang: Lang): Fact[] {
  const s = t(lang);
  const out: Fact[] = [];
  if (post.license) out.push({ key: "license", label: s.license, value: post.license });
  if (post.size) out.push({ key: "size", label: s.size, value: post.size });
  if (post.arabic) out.push({ key: "arabic", label: s.arabic, value: post.arabic });
  if (post.kind) out.push({ key: "kind", label: s.kind, value: post.kind });
  return out;
}
