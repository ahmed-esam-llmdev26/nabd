import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const lang = url.searchParams.get("lang");
  const theme = url.searchParams.get("theme");
  const next = url.searchParams.get("next") || "/";
  const res = NextResponse.redirect(new URL(next, url.origin));
  if (lang === "ar" || lang === "en") {
    res.cookies.set("lang", lang, { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  if (theme === "dark" || theme === "light") {
    res.cookies.set("theme", theme, { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  return res;
}
