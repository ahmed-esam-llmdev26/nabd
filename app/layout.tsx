import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getPrefs } from "@/lib/prefs";
import { t } from "@/lib/i18n";
import Prefs from "@/components/Prefs";
import Nav, { BottomNav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "نبض — فيد الذكاء الاصطناعي",
  description: "نبض: فيد يومي بالموديلات والأدوات والمشاريع المفتوحة في الذكاء الاصطناعي، مع برومت جاهز لكل بوست.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, theme, dir } = await getPrefs();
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
