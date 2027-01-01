import { db } from "@/lib/supabase";
import type { Post } from "@/lib/types";
import PostCard from "@/components/PostCard";
import PageHeader from "@/components/PageHeader";
import SearchField from "@/components/SearchField";
import TagChip from "@/components/TagChip";
import Pagination from "@/components/Pagination";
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
    for (const tag of row.tags ?? []) tagCount.set(tag, (tagCount.get(tag) ?? 0) + 1);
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
  const filtering = Boolean(sp.tag || sp.kind || sp.q);

  return (
    <main>
      <PageHeader title={s.feed} meta={`${count} ${s.posts} · ${s.tagline}`}>
        <SearchField placeholder={s.searchPlaceholder} defaultValue={sp.q} keep={[
          { name: "tag", value: sp.tag },
          { name: "kind", value: sp.kind },
        ]} />
        <div className="chips">
          <TagChip href={qs(sp, { tag: "", kind: "", page: "" })} active={!filtering}>
            {s.all}
          </TagChip>
          {kinds.map(([kind, n]) => (
            <TagChip
              key={kind}
              href={sp.kind === kind ? qs(sp, { kind: "", page: "" }) : qs(sp, { kind, page: "" })}
              active={sp.kind === kind}
              count={n}
            >
              {kind}
            </TagChip>
          ))}
          {tags.map(([tag, n]) => (
            <TagChip
              key={tag}
              href={sp.tag === tag ? qs(sp, { tag: "", page: "" }) : qs(sp, { tag, page: "" })}
              active={sp.tag === tag}
              count={n}
            >
              {tag}
            </TagChip>
          ))}
        </div>
      </PageHeader>

      {posts.length === 0 ? (
        <div className="empty">{s.noPosts}</div>
      ) : (
        <div className="feed">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} lang={lang} />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        pages={pages}
        hrefFor={(target) => qs(sp, { page: String(target) })}
        labels={{ newer: s.newer, older: s.older, page: s.page, of: s.of }}
      />
      <BackToTop label={s.top} />
    </main>
  );
}
