import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase";
import { slugify, shortHash } from "@/lib/slug";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Incoming = {
  slug?: string;
  title?: string;
  summary?: string | null;
  body?: string | null;
  kind?: string | null;
  license?: string | null;
  source_url?: string | null;
  tags?: string[] | string | null;
  published_at?: string | null;
  image_url?: string | null;
  prompt?: string | null;
  prompt_en?: string | null;
};

function authorized(req: Request): boolean {
  const expected = process.env.INGEST_TOKEN;
  if (!expected) return false;
  const header = req.headers.get("x-ingest-token") ?? "";
  const bearer = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  return header === expected || bearer === expected;
}

function normalize(input: Incoming) {
  const title = (input.title ?? "").toString().trim();
  if (!title) return null;
  const source_url = input.source_url ? input.source_url.toString().trim() : null;
  const base = input.slug?.toString().trim() || slugify(title) || "post";
  const slug = input.slug ? base : `${base}-${shortHash(source_url ?? title)}`;
  const tags = Array.isArray(input.tags)
    ? input.tags.map((t) => String(t).trim()).filter(Boolean)
    : typeof input.tags === "string"
      ? input.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];
  return {
    slug,
    title,
    summary: input.summary ?? null,
    body: input.body ?? null,
    kind: input.kind ?? null,
    license: input.license ?? null,
    source_url,
    tags,
    published_at: input.published_at ?? null,
    image_url: input.image_url ?? null,
    prompt: input.prompt ?? null,
    prompt_en: input.prompt_en ?? null,
  };
}

export async function POST(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  const raw: Incoming[] = Array.isArray(payload)
    ? (payload as Incoming[])
    : Array.isArray((payload as { posts?: Incoming[] })?.posts)
      ? ((payload as { posts: Incoming[] }).posts)
      : [payload as Incoming];

  const rows = raw.map(normalize).filter((r): r is NonNullable<typeof r> => r !== null);
  if (rows.length === 0) {
    return NextResponse.json({ ok: false, error: "no valid posts (title required)" }, { status: 400 });
  }

  const supabase = adminDb();
  const now = new Date().toISOString();

  const withDefaults = rows.map((r) => ({
    ...r,
    published_at: r.published_at ?? now,
    updated_at: now,
  }));

  const single = !Array.isArray(payload) && !Array.isArray((payload as { posts?: unknown })?.posts);

  if (single) {
    const row = withDefaults[0];
    const { data, error } = await supabase
      .from("posts")
      .upsert(row, { onConflict: row.source_url ? "source_url" : "slug" })
      .select("id,slug")
      .single();
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, id: data.id, slug: data.slug }, { status: 200 });
  }

  const { data, error } = await supabase
    .from("posts")
    .upsert(withDefaults, { onConflict: "source_url" })
    .select("id,slug");
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, count: data?.length ?? 0, ids: (data ?? []).map((d) => d.id) }, { status: 200 });
}

export async function GET() {
  return NextResponse.json({ ok: true, hint: "POST JSON here with the x-ingest-token header" });
}
