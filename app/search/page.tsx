import { db } from "@/lib/supabase";
import type { Post } from "@/lib/types";
import PostCard from "@/components/PostCard";
import PageHeader from "@/components/PageHeader";
import SearchField from "@/components/SearchField";
import { getPrefs } from "@/lib/prefs";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const [{ lang }] = await Promise.all([getPrefs()]);
  const s = t(lang);
  const term = (q ?? "").trim();

  let posts: Post[] = [];
  if (term) {
    const { data, error } = await db()
      .from("posts")
      .select("*")
      .or(
        `title.ilike.%${term}%,summary.ilike.%${term}%,body.ilike.%${term}%,` +
          `title_en.ilike.%${term}%,summary_en.ilike.%${term}%,body_en.ilike.%${term}%`,
      )
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(60);
    if (error) console.error("search failed", error.message);
    posts = (data ?? []) as Post[];
  }

  return (
    <main>
      <PageHeader
        title={s.search}
        meta={term ? `${posts.length} ${s.resultsFor} «${term}»` : s.typeHere}
      >
        <SearchField action="/search" defaultValue={term} placeholder={s.searchPlaceholder} />
      </PageHeader>

      {term && posts.length === 0 ? <div className="empty">{s.noResults}</div> : null}

      <div className="feed">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} lang={lang} />
        ))}
      </div>
    </main>
  );
}
