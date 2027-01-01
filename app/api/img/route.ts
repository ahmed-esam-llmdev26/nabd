export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams.get("u");
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prefix = base ? `${base}/storage/v1/object/public/covers/` : "";
  if (!u || !prefix || !u.startsWith(prefix)) {
    return new Response("not found", { status: 404 });
  }
  try {
    const r = await fetch(u);
    if (!r.ok || !r.body) return new Response("upstream error", { status: 502 });
    return new Response(r.body, {
      headers: {
        "content-type": r.headers.get("content-type") ?? "image/jpeg",
        "cache-control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("upstream error", { status: 502 });
  }
}
