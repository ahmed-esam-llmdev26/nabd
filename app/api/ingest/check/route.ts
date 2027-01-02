import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase";
import { checkPost } from "@/lib/ingest-rules";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(req: Request): boolean {
  const expected = process.env.INGEST_TOKEN;
  if (!expected) return false;
  const header = req.headers.get("x-ingest-token") ?? "";
  const bearer = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  return header === expected || bearer === expected;
}

/* Re-checks every published post against the same rules /api/ingest enforces,
   so a post that slipped through before the rules existed shows up here. */
export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const supabase = adminDb();
  const pageSize = 500;
  let from = 0;
  const failed: { slug: string; title: string | null; problems: string[] }[] = [];
  let checked = 0;

  for (;;) {
    const { data, error } = await supabase
      .from("posts")
      .select(
        "slug,title,title_en,summary,summary_en,body,body_en,prompt,prompt_en,kind,license,size,arabic,tags",
      )
      .range(from, from + pageSize - 1);
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    const rows = (data ?? []) as Record<string, unknown>[];
    for (const row of rows) {
      checked += 1;
      const problems = checkPost(row);
      if (problems.length) {
        failed.push({
          slug: String(row.slug ?? ""),
          title: (row.title as string | null) ?? null,
          problems,
        });
      }
    }
    if (rows.length < pageSize) break;
    from += pageSize;
  }

  return NextResponse.json(
    {
      ok: failed.length === 0,
      checked,
      failedCount: failed.length,
      failed,
    },
    { status: 200 },
  );
}
