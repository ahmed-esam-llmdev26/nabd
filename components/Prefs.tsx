"use client";

import { usePathname } from "next/navigation";
import { IconMoon, IconSun } from "./Icons";

type Props = { lang: "ar" | "en"; theme: "dark" | "light"; compact?: boolean };

export default function Prefs({ lang, theme, compact }: Props) {
  const pathname = usePathname() || "/";
  const nextLang = lang === "ar" ? "en" : "ar";
  const nextTheme = theme === "dark" ? "light" : "dark";
  const base = `/api/prefs?next=${encodeURIComponent(pathname)}`;
  const themeLabel =
    lang === "ar" ? (theme === "dark" ? "نهاري" : "ليلي") : theme === "dark" ? "Light" : "Dark";

  if (compact) {
    return (
      <div className="prefsmini">
        <a className="prefpill" href={`${base}&lang=${nextLang}`} aria-label="language">
          {lang === "ar" ? "EN" : "عربي"}
        </a>
        <a className="prefpill icon" href={`${base}&theme=${nextTheme}`} aria-label={themeLabel} title={themeLabel}>
          {theme === "dark" ? <IconSun /> : <IconMoon />}
          <span>{themeLabel}</span>
        </a>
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
