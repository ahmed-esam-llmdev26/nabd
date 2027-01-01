import { cookies } from "next/headers";

export type Lang = "ar" | "en";
export type Theme = "dark" | "light";

export async function getPrefs(): Promise<{ lang: Lang; theme: Theme; dir: "rtl" | "ltr" }> {
  const c = await cookies();
  const lang: Lang = c.get("lang")?.value === "en" ? "en" : "ar";
  const theme: Theme = c.get("theme")?.value === "light" ? "light" : "dark";
  return { lang, theme, dir: lang === "ar" ? "rtl" : "ltr" };
}
