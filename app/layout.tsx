import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "نبض — فيد الذكاء الاصطناعي",
  description: "نبض: فيد يومي بالموديلات والأدوات والمشاريع المفتوحة في الذكاء الاصطناعي.",
};

export const viewport: Viewport = {
  themeColor: "#0b0d12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <div className="wrap">
          <header className="top">
            <a className="brand" href="/">
              <span className="dot" />
              نبض
            </a>
            <nav>
              <a href="/tags">الوسوم</a>
              <a href="/search">بحث</a>
            </nav>
          </header>
          {children}
          <footer>نبض — فيد الذكاء الاصطناعي العربي · {new Date().getFullYear()}</footer>
        </div>
      </body>
    </html>
  );
}
