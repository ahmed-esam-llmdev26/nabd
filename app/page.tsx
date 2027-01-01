import { db } from "@/lib/supabase";
import type { Post } from "@/lib/types";
import PostCard from "@/components/PostCard";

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
    for (const t of row.tags ?? []) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);
    if (row.kind) kindCount.set(row.kind, (kindCount.get(row.kind) ?? 0) + 1);
  }
  const tags = [...tagCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  const kinds = [...kindCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  return { tags, kinds };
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
  const [{ posts, count, page }, { tags, kinds }] = await Promise.all([getPosts(sp), getFacets()]);
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <main>
      <h1>نبض</h1>
      <p className="sub">
        فيد الذكاء الاصطناعي: موديلات، أدوات، ومشاريع مفتوحة — {count} بوست
      </p>

      <form className="searchbar" action="/" method="get">
        {sp.tag ? <input type="hidden" name="tag" value={sp.tag} /> : null}
        {sp.kind ? <input type="hidden" name="kind" value={sp.kind} /> : null}
        <input type="search" name="q" defaultValue={sp.q ?? ""} placeholder="دوّر في الفيد..." />
        <button type="submit">بحث</button>
      </form>

      <div className="filters">
        <a className={"chip" + (!sp.tag && !sp.kind ? " on" : "")} href={qs(sp, { tag: "", kind: "", page: "" })}>الكل</a>
        {kinds.map(([k, n]) => (
          <a
            key={k}
            className={"chip" + (sp.kind === k ? " on" : "")}
            href={sp.kind === k ? qs(sp, { kind: "", page: "" }) : qs(sp, { kind: k, page: "" })}
          >
            {k} ({n})
          </a>
        ))}
        {tags.map(([t, n]) => (
          <a
            key={t}
            className={"chip" + (sp.tag === t ? " on" : "")}
            href={sp.tag === t ? qs(sp, { tag: "", page: "" }) : qs(sp, { tag: t, page: "" })}
          >
            #{t} ({n})
          </a>
        ))}
      </div>

      {posts.length === 0 ? (
        <div className="empty">مفيش بوستات هنا لسه.</div>
      ) : (
        <div className="cards">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}

      {pages > 1 ? (
        <div className="pager">
          {page > 1 ? <a href={qs(sp, { page: String(page - 1) })}>→ أقدم</a> : <span />}
          <span>{page} / {pages}</span>
          {page < pages ? <a href={qs(sp, { page: String(page + 1) })}>أحدث ←</a> : <span />}
        </div>
      ) : null}
    </main>
  );
}
