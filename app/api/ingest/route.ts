import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase";
import { slugify, shortHash } from "@/lib/slug";
import { checkPost } from "@/lib/ingest-rules";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Incoming = Record<string, unknown>;

/* Fields the endpoint is allowed to write. Anything else is ignored. */
const WRITABLE = [
  "slug",
  "title",
  "title_en",
  "summary",
  "summary_en",
  "body",
  "body_en",
  "kind",
  "license",
  "source_url",
  "tags",
  "published_at",
  "image_url",
  "prompt",
  "prompt_en",
  "size",
  "arabic",
] as const;

function authorized(req: Request): boolean {
  const expected = process.env.INGEST_TOKEN;
  if (!expected) return false;
  const header = req.headers.get("x-ingest-token") ?? "";
  const bearer = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  return header === expected || bearer === expected;
}

function text(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return null;
}

function tagList(value: unknown): string[] | undefined {
  if (value === undefined || value === null) return undefined;
  const list = Array.isArray(value)
    ? value.map((t) => String(t).trim())
    : String(value).split(",").map((t) => t.trim());
  return list.filter(Boolean);
}

/* Only the keys the caller actually sent, coerced to the column types. */
function provided(input: Incoming) {
  const out: Record<string, unknown> = {};
  for (const key of WRITABLE) {
    if (!(key in input)) continue;
    if (key === "tags") {
      const tags = tagList(input.tags);
      if (tags) out.tags = tags;
      continue;
    }
    const value = text(input[key]);
    if (value !== null) out[key] = value;
  }
  return out;
}

function identity(input: Incoming) {
  const source = text(input.source_url)?.trim() || "";
  const slug = text(input.slug)?.trim() || "";
  const title = text(input.title)?.trim() || "";
  const derived = slug || (title ? `${slugify(title)}-${shortHash(source || title)}` : "");
  return { source, slug, title, derived };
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

  const batch = Array.isArray((payload as { posts?: unknown })?.posts);
  const raw: Incoming[] = Array.isArray(payload)
    ? (payload as Incoming[])
    : batch
      ? ((payload as { posts: Incoming[] }).posts ?? [])
      : [payload as Incoming];

  if (raw.length === 0) {
    return NextResponse.json({ ok: false, error: "no posts in payload" }, { status: 400 });
  }

  const supabase = adminDb();
  const now = new Date().toISOString();

  /* Work out, for each item, whether it is a new post or an update. */
  const prepared: {
    index: number;
    fields: Record<string, unknown>;
    existingId: string | null;
    existingSlug: string | null;
  }[] = [];

  for (let index = 0; index < raw.length; index++) {
    const input = raw[index] ?? {};
    const fields = provided(input);
    const { source, slug, derived } = identity(input);

    let existingId: string | null = null;
    let existingSlug: string | null = null;
    if (source || slug) {
      const query = supabase.from("posts").select("id,slug");
      const { data } = source
        ? await query.eq("source_url", source).maybeSingle()
        : await query.eq("slug", slug).maybeSingle();
      if (data) {
        existingId = data.id as string;
        existingSlug = data.slug as string;
      }
    }

    if (!existingId && !derived) {
      return NextResponse.json(
        {
          ok: false,
          error: "post does not match the feed shape",
          index,
          problems: ["title or slug is required"],
        },
        { status: 422 },
      );
    }

    if (!existingId) fields.slug = derived;

    prepared.push({ index, fields, existingId, existingSlug });
  }

  /* New posts must carry the whole shape; updates are merged, never blanked. */
  const created: Record<string, unknown>[] = [];
  for (const item of prepared) {
    if (item.existingId) continue;
    const problems = checkPost(item.fields);
    if (problems.length) {
      return NextResponse.json(
        {
          ok: false,
          error: "post does not match the feed shape",
          index: item.index,
          slug: item.fields.slug,
          problems,
        },
        { status: 422 },
      );
    }
    created.push({
      ...item.fields,
      published_at: item.fields.published_at ?? now,
      updated_at: now,
    });
  }

  const updated: { id: string; slug: string; fields: string[] }[] = [];
  for (const item of prepared) {
    if (!item.existingId) continue;
    const fields = { ...item.fields };
    delete fields.slug;
    /* An update may send a single field, so only the content rules apply to what
       it sent; a missing field is not a failure here. */
    const blocking = checkPost(fields).filter((problem) => !problem.endsWith("is required"));
    if (blocking.length) {
      return NextResponse.json(
        {
          ok: false,
          error: "post does not match the feed rules",
          index: item.index,
          slug: item.existingSlug,
          problems: blocking,
        },
        { status: 422 },
      );
    }
    if (Object.keys(fields).length === 0) {
      updated.push({ id: item.existingId, slug: item.existingSlug ?? "", fields: [] });
      continue;
    }
    const { error } = await supabase
      .from("posts")
      .update({ ...fields, updated_at: now })
      .eq("id", item.existingId);
    if (error) {
      return NextResponse.json({ ok: false, error: error.message, index: item.index }, { status: 500 });
    }
    updated.push({
      id: item.existingId,
      slug: item.existingSlug ?? "",
      fields: Object.keys(fields),
    });
  }

  let inserted: { id: string; slug: string }[] = [];
  if (created.length) {
    const { data, error } = await supabase
      .from("posts")
      .upsert(created, { onConflict: "source_url" })
      .select("id,slug");
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    inserted = (data ?? []) as { id: string; slug: string }[];
  }

  const single = !Array.isArray(payload) && !batch;
  return NextResponse.json(
    {
      ok: true,
      created: inserted.length,
      updated: updated.length,
      ...(single && inserted[0] ? { id: inserted[0].id, slug: inserted[0].slug } : {}),
      ...(single && updated[0] ? { id: updated[0].id, slug: updated[0].slug, fields: updated[0].fields } : {}),
      ...(inserted.length ? { ids: inserted.map((d) => d.id) } : {}),
    },
    { status: 200 },
  );
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    hint: "POST JSON here with the x-ingest-token header. GET /api/ingest/check re-checks existing posts.",
  });
}
