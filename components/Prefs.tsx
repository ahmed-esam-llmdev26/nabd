"use client";

import { usePathname } from "next/navigation";

type Props = { lang: "ar" | "en"; theme: "dark" | "light"; compact?: boolean };

export default function Prefs({ lang, theme, compact }: Props) {
  const pathname = usePathname() || "/";
  const nextLang = lang === "ar" ? "en" : "ar";
  const nextTheme = theme === "dark" ? "light" : "dark";
  const base = `/api/prefs?next=${encodeURIComponent(pathname)}`;

  if (compact) {
    return (
      <div className="seg" style={{ maxWidth: 220 }}>
        <a href={`${base}&lang=${nextLang}`}>{lang === "ar" ? "EN" : "ع"}</a>
        <a href={`${base}&theme=${nextTheme}`}>{theme === "dark" ? "☀" : "☾"}</a>
      </div>
    );
  }

  return (
    <div className="sidefoot">
      <div className="seg">
        <a className={lang === "ar" ? "on" : ""} href={`${base}&lang=ar`}>عربي</a>
        <a className={lang === "en" ? "on" : ""} href={`${base}&lang=en`}>EN</a>
      </div>
      <div className="seg">
        <a className={theme === "dark" ? "on" : ""} href={`${base}&theme=dark`}>
          {lang === "ar" ? "ليلي" : "Dark"}
        </a>
        <a className={theme === "light" ? "on" : ""} href={`${base}&theme=light`}>
          {lang === "ar" ? "نهاري" : "Light"}
        </a>
      </div>
    </div>
  );
}
