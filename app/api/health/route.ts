import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  let dbOk = false;
  let count: number | null = null;
  try {
    const { count: c, error } = await db().from("posts").select("id", { count: "exact", head: true });
    dbOk = !error;
    count = c ?? null;
  } catch {
    dbOk = false;
  }
  return NextResponse.json(
    { ok: true, db: dbOk, posts: count, ms: Date.now() - started },
    { status: 200, headers: { "cache-control": "no-store" } },
  );
}
