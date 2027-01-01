import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getPrefs } from "@/lib/prefs";
import { t } from "@/lib/i18n";
import Prefs from "@/components/Prefs";
import Nav, { BottomNav } from "@/components/Nav";
import { db } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "نبض — فيد الذكاء الاصطناعي",
  description: "نبض: فيد يومي بالموديلات والأدوات والمشاريع المفتوحة في الذكاء الاصطناعي، مع برومت جاهز لكل بوست.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

async function topTags(): Promise<string[]> {
  try {
    const { data } = await db().from("posts").select("tags").limit(2000);
    const count = new Map<string, number>();
    for (const row of (data ?? []) as { tags: string[] | null }[]) {
      for (const t of row.tags ?? []) count.set(t, (count.get(t) ?? 0) + 1);
    }
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t);
  } catch {
    return [];
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ lang, theme, dir }, tags] = await Promise.all([getPrefs(), topTags()]);
  const s = t(lang);
  const labels = { feed: s.feed, tags: s.tags, search: s.search };

  return (
    <html lang={lang} dir={dir} data-theme={theme}>
      <body>
        <div className="shell">
          <aside className="side">
            <a className="brand" href="/">
              <b>{s.brand}</b>
              <span>{s.tagline}</span>
            </a>
            <Nav labels={labels} />
            {tags.length ? (
              <div className="sidetags">
                <span className="sidetags-label">{lang === "ar" ? "أكثر الوسوم" : "Top tags"}</span>
                <div className="sidetags-list">
                  {tags.map((tg) => (
                    <a key={tg} href={`/?tag=${encodeURIComponent(tg)}`}>{tg}</a>
                  ))}
                </div>
              </div>
            ) : null}
            <Prefs lang={lang} theme={theme} />
          </aside>
          <div className="main">
            <div className="topbar">
              <a className="brand" href="/">
                <b>{s.brand}</b>
              </a>
              <div className="spacer" />
              <Prefs lang={lang} theme={theme} compact />
            </div>
            <div className="content">{children}</div>
          </div>
        </div>
        <BottomNav labels={labels} />
      </body>
    </html>
  );
}
