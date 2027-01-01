import { db } from "@/lib/supabase";
import type { Post } from "@/lib/types";
import PostItem from "@/components/PostItem";
import BackToTop from "@/components/BackToTop";
import { getPrefs } from "@/lib/prefs";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;
type SP = { tag?: string; kind?: string; q?: string; page?: string };

async function getPosts(sp: SP) {
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const from = (page - 1) * PAGE_SIZE;
  let q = db()
    .from("posts")
    .select("*", { count: "exact" })
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  if (sp.tag) q = q.contains("tags", [sp.tag]);
  if (sp.kind) q = q.eq("kind", sp.kind);
  if (sp.q) q = q.or(`title.ilike.%${sp.q}%,summary.ilike.%${sp.q}%,body.ilike.%${sp.q}%`);
  const { data, count, error } = await q;
  if (error) {
    console.error("posts query failed", error.message);
    return { posts: [] as Post[], count: 0, page };
  }
  return { posts: (data ?? []) as Post[], count: count ?? 0, page };
}

async function getFacets() {
  const { data } = await db().from("posts").select("tags,kind").limit(2000);
  const tagCount = new Map<string, number>();
  const kindCount = new Map<string, number>();
  for (const row of (data ?? []) as { tags: string[] | null; kind: string | null }[]) {
    for (const tg of row.tags ?? []) tagCount.set(tg, (tagCount.get(tg) ?? 0) + 1);
    if (row.kind) kindCount.set(row.kind, (kindCount.get(row.kind) ?? 0) + 1);
  }
  return {
    tags: [...tagCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10),
    kinds: [...kindCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6),
  };
}

function qs(base: SP, patch: SP) {
  const merged = { ...base, ...patch };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) p.set(k, String(v));
  const s = p.toString();
  return s ? `/?${s}` : "/";
}

export default async function Home({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [{ lang }, { posts, count, page }, { tags, kinds }] = await Promise.all([
    getPrefs(),
    getPosts(sp),
    getFacets(),
  ]);
  const s = t(lang);
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <main>
      <div className="pagehead">
        <h1>{s.feed}</h1>
        <p>
          {count} {s.posts} · {s.tagline}
        </p>
      </div>

      <form className="searchrow" action="/" method="get">
        {sp.tag ? <input type="hidden" name="tag" value={sp.tag} /> : null}
        {sp.kind ? <input type="hidden" name="kind" value={sp.kind} /> : null}
        <input type="search" name="q" defaultValue={sp.q ?? ""} placeholder={s.searchPlaceholder} />
      </form>

      <div className="chips">
        <a className={"chip" + (!sp.tag && !sp.kind ? " on" : "")} href={qs(sp, { tag: "", kind: "", page: "" })}>
          {s.all}
        </a>
        {kinds.map(([k, n]) => (
          <a
            key={k}
            className={"chip" + (sp.kind === k ? " on" : "")}
            href={sp.kind === k ? qs(sp, { kind: "", page: "" }) : qs(sp, { kind: k, page: "" })}
          >
            {k} {n}
          </a>
        ))}
        {tags.map(([tg, n]) => (
          <a
            key={tg}
            className={"chip" + (sp.tag === tg ? " on" : "")}
            href={sp.tag === tg ? qs(sp, { tag: "", page: "" }) : qs(sp, { tag: tg, page: "" })}
          >
            {tg} {n}
          </a>
        ))}
      </div>

      {posts.length === 0 ? (
        <div className="empty">{s.noPosts}</div>
      ) : (
        <div className="feed">
          {posts.map((p) => (
            <PostItem key={p.id} post={p} lang={lang} />
          ))}
        </div>
      )}

      {pages > 1 ? (
        <div className="pager">
          {page > 1 ? <a href={qs(sp, { page: String(page - 1) })}>← {s.newer}</a> : <span />}
          <span>
            {s.page} {page} / {pages}
          </span>
          {page < pages ? <a href={qs(sp, { page: String(page + 1) })}>{s.older} →</a> : <span />}
        </div>
      ) : null}
      <BackToTop label={lang === "ar" ? "لفوق" : "Top"} />
    </main>
  );
}
