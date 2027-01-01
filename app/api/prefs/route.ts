import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const lang = url.searchParams.get("lang");
  const theme = url.searchParams.get("theme");
  const raw = url.searchParams.get("next") || "/";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";

  const res = new NextResponse(null, {
    status: 302,
    headers: { location: next, "cache-control": "no-store" },
  });
  if (lang === "ar" || lang === "en") {
    res.cookies.set("lang", lang, { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  if (theme === "dark" || theme === "light") {
    res.cookies.set("theme", theme, { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  return res;
}
