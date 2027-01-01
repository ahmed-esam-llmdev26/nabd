import type { Post } from "@/lib/types";

export function fmtDate(v: string | null) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
}

export default function PostCard({ post }: { post: Post }) {
  const tags = (post.tags ?? []).slice(0, 4);
  return (
    <a className="card" href={`/${post.slug}`}>
      <h3>{post.title}</h3>
      {post.summary ? <p>{post.summary}</p> : null}
      <div className="meta">
        {post.kind ? <span className="badge">{post.kind}</span> : null}
        <span>{fmtDate(post.published_at ?? post.created_at)}</span>
        {tags.map((t) => (
          <span className="tag" key={t}>#{t}</span>
        ))}
      </div>
    </a>
  );
}
