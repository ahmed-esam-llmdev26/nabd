import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getPrefs } from "@/lib/prefs";
import { t } from "@/lib/i18n";
import Prefs from "@/components/Prefs";
import { BottomNav } from "@/components/Nav";
import Sidebar from "@/components/Sidebar";
import Brand from "@/components/Brand";
import { db } from "@/lib/supabase";

export async function generateMetadata(): Promise<Metadata> {
  const [{ lang }] = await Promise.all([getPrefs()]);
  const s = t(lang);
  return {
    title: s.metaTitle,
    description: s.metaDescription,
    applicationName: s.brand,
    icons: {
      icon: [
        {
          url: "/brand/favicon-32.png",
          sizes: "32x32",
          type: "image/png",
          media: "(prefers-color-scheme: dark)",
        },
        {
          url: "/brand/favicon-32-light.png",
          sizes: "32x32",
          type: "image/png",
          media: "(prefers-color-scheme: light)",
        },
        { url: "/brand/favicon-128.png", sizes: "128x128", type: "image/png" },
        { url: "/brand/favicon-512.png", sizes: "512x512", type: "image/png" },
      ],
      shortcut: ["/brand/favicon-32.png"],
      apple: [{ url: "/brand/apple-touch-icon-180.png", sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      title: s.metaTitle,
      description: s.metaDescription,
      siteName: s.brand,
      type: "website",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

async function topTags(): Promise<string[]> {
  try {
    const { data } = await db().from("posts").select("tags").limit(2000);
    const count = new Map<string, number>();
    for (const row of (data ?? []) as { tags: string[] | null }[]) {
      for (const tag of row.tags ?? []) count.set(tag, (count.get(tag) ?? 0) + 1);
    }
    return [...count.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag]) => tag);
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
          <Sidebar lang={lang} theme={theme} tags={tags} />
          <div className="main">
            <div className="topbar">
              <a className="brand" href="/" aria-label={s.brand}>
                <Brand lang={lang} theme={theme} variant="mark" alt={s.brand} />
              </a>
              <div className="spacer" />
              <Prefs lang={lang} theme={theme} compact />
            </div>
            <div className="content">{children}</div>
            <footer className="credit">
              <span>{s.credit}</span>
              <span aria-hidden="true">·</span>
              <span className="credit-note">{s.formerly}</span>
            </footer>
          </div>
        </div>
        <BottomNav labels={labels} />
      </body>
    </html>
  );
}
