import { db } from "@/lib/supabase";
import type { Post } from "@/lib/types";
import PostCard from "@/components/PostCard";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const term = (q ?? "").trim();

  let posts: Post[] = [];
  if (term) {
    const { data, error } = await db()
      .from("posts")
      .select("*")
      .or(`title.ilike.%${term}%,summary.ilike.%${term}%,body.ilike.%${term}%`)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(50);
    if (error) console.error("search failed", error.message);
    posts = (data ?? []) as Post[];
  }

  return (
    <main>
      <h1>بحث</h1>
      <form className="searchbar" action="/search" method="get">
        <input type="search" name="q" defaultValue={term} placeholder="كلمة، أداة، موديل..." />
        <button type="submit">دوّر</button>
      </form>

      {term ? (
        <p className="sub">{posts.length} نتيجة عن «{term}»</p>
      ) : (
        <p className="sub">اكتب كلمة وابدأ.</p>
      )}

      <div className="cards">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
    </main>
  );
}
