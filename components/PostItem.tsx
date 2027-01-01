import type { Post } from "@/lib/types";
import { fmtDate } from "@/lib/i18n";

export function imgSrc(url: string | null): string | null {
  if (!url) return null;
  return `/api/img?u=${encodeURIComponent(url)}`;
}

export default function PostItem({ post, lang }: { post: Post; lang: "ar" | "en" }) {
  const img = imgSrc(post.image_url);
  const tags = (post.tags ?? []).slice(0, 2);
  return (
    <a className="item" href={`/${encodeURIComponent(post.slug)}`}>
      <span className="thumb">
        {img ? <img src={img} alt="" loading="lazy" decoding="async" /> : null}
      </span>
      <span className="text">
        <h3 dir="auto">{post.title}</h3>
        {post.summary ? <p dir="auto">{post.summary}</p> : null}
        <span className="meta">
          {post.kind ? <span className="badge">{post.kind}</span> : null}
          <span>{fmtDate(post.published_at ?? post.created_at, lang)}</span>
          {tags.length ? <span className="dot">·</span> : null}
          {tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </span>
      </span>
    </a>
  );
}
