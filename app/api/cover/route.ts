import { db } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const W = 800;
const H = 420;

/* Rough advance widths, in em, for wrapping without a font engine. */
function emWidth(ch: string): number {
  if (ch === " ") return 0.28;
  if (/[A-Z0-9]/.test(ch)) return 0.6;
  if (/[a-z]/.test(ch)) return 0.52;
  if (/[\u0600-\u06FF]/.test(ch)) return 0.5;
  if (/[.,:;!'’·…\-–—]/.test(ch)) return 0.3;
  return 0.55;
}

function wrap(text: string, size: number, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    const width = [...next].reduce((sum, ch) => sum + emWidth(ch) * size, 0);
    if (width <= maxWidth || !cur) {
      cur = next;
    } else {
      lines.push(cur);
      cur = word;
      if (lines.length === maxLines) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  const used = lines.join(" ").split(/\s+/).length;
  if (used < words.length && lines.length) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = `${last.replace(/[،,.\s]+$/, "")}…`;
  }
  return lines;
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/*
  Generated cover for a post that arrived without one. Rendered as SVG at request
  time from the post's own title, kind and tags, so the ingest path never needs to
  know about images.
*/
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const slug = params.get("slug") ?? "";
  const lang = params.get("lang") === "en" ? "en" : "ar";
  if (!slug) return new Response("not found", { status: 404 });

  const { data } = await db()
    .from("posts")
    .select("title,title_en,kind,tags")
    .eq("slug", slug)
    .maybeSingle();

  const ar = ((data?.title as string | null) ?? "").trim();
  const en = ((data?.title_en as string | null) ?? "").trim();
  const title = (lang === "en" ? en || ar : ar || en) || slug;
  const kind = ((data?.kind as string | null) ?? "").trim();
  const tags = ((data?.tags as string[] | null) ?? []).slice(0, 3);
  const meta = [kind, ...tags.filter((t) => t !== kind)].filter(Boolean).join(" · ");

  const size = 40;
  const lines = wrap(title, size, W - 140, 3);
  const dir = lang === "en" ? "ltr" : "rtl";
  /* Both languages sit on the right edge: RTL from its start, LTR from its end. */
  const anchor = lang === "en" ? "end" : "start";
  const startY = 190 - (lines.length - 1) * 28;

  const titleLines = lines
    .map(
      (line, i) =>
        `<text x="${W - 40}" y="${startY + i * 56}" text-anchor="${anchor}" direction="${dir}" ` +
        `font-size="${size}" font-weight="700" fill="#eef1f7">${esc(line)}</text>`,
    )
    .join("");

  const metaLine = meta
    ? `<text x="${W - 40}" y="${H - 62}" text-anchor="${anchor}" direction="${dir}" ` +
      `font-size="22" font-weight="500" fill="#9aa3b5">${esc(meta)}</text>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b0d12"/>
      <stop offset="1" stop-color="#161a24"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <circle cx="${W - 60}" cy="30" r="150" fill="#1c2234"/>
  <rect x="36" y="34" width="10" height="20" rx="5" fill="#7c9cff"/>
  <text x="60" y="52" font-size="26" font-weight="700" fill="#eef1f7">${lang === "en" ? "Marsad" : "مرصد"}</text>
  <g font-family="'IBM Plex Sans Arabic','Segoe UI',system-ui,-apple-system,sans-serif">${titleLines}</g>
  <g font-family="'IBM Plex Sans Arabic','Segoe UI',system-ui,-apple-system,sans-serif">${metaLine}</g>
  <line x1="40" y1="${H - 34}" x2="${W - 40}" y2="${H - 34}" stroke="#262c3c" stroke-width="2"/>
</svg>`;

  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=300, stale-while-revalidate=600",
    },
  });
}
