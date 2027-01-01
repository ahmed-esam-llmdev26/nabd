import { db } from "@/lib/supabase";
import type { Post } from "@/lib/types";
import PostItem from "@/components/PostItem";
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
      .or(`title.ilike.%${term}%,summary.ilike.%${term}%,body.ilike.%${term}%`)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(60);
    if (error) console.error("search failed", error.message);
    posts = (data ?? []) as Post[];
  }

  return (
    <main>
      <div className="pagehead">
        <h1>{s.search}</h1>
        <p>{term ? `${posts.length} ${s.resultsFor} «${term}»` : s.typeHere}</p>
      </div>

      <form className="searchrow" action="/search" method="get">
        <input type="search" name="q" defaultValue={term} placeholder={s.searchPlaceholder} />
        <button className="btn" type="submit">{s.search}</button>
      </form>

      {term && posts.length === 0 ? <div className="empty">{s.noResults}</div> : null}

      <div className="feed">
        {posts.map((p) => (
          <PostItem key={p.id} post={p} lang={lang} />
        ))}
      </div>
    </main>
  );
}
