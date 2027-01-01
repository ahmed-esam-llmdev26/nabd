import { notFound } from "next/navigation";
import { db } from "@/lib/supabase";
import type { Post } from "@/lib/types";
import { fmtDate } from "@/components/PostCard";

export const dynamic = "force-dynamic";

async function getPost(slug: string): Promise<Post | null> {
  const { data, error } = await db().from("posts").select("*").eq("slug", slug).maybeSingle();
  if (error) {
    console.error("post query failed", error.message);
    return null;
  }
  return (data as Post) ?? null;
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(decodeURIComponent(slug));
  if (!post) notFound();

  const body = post.body ?? "";
  const paragraphs = body.split(/\n{2,}/).filter((p) => p.trim().length > 0);

  return (
    <main>
      <a href="/" className="sub">→ رجوع للفيد</a>
      <article className="article">
        <h1>{post.title}</h1>
        <div className="meta">
          {post.kind ? <span className="badge">{post.kind}</span> : null}
          <span>{fmtDate(post.published_at ?? post.created_at)}</span>
          {(post.tags ?? []).map((t) => (
            <a className="tag" key={t} href={`/?tag=${encodeURIComponent(t)}`}>#{t}</a>
          ))}
        </div>
        {post.summary ? <p className="sub" style={{ marginTop: 14 }}>{post.summary}</p> : null}
        <div className="body">
          {paragraphs.length ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p>{post.summary ?? ""}</p>}
        </div>
        {post.source_url ? (
          <a className="src" href={post.source_url} target="_blank" rel="noreferrer noopener">
            المصدر الأصلي ↗
          </a>
        ) : null}
      </article>
    </main>
  );
}
