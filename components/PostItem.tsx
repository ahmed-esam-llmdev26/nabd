import type { Post } from "@/lib/types";
import { fmtDate } from "@/lib/i18n";
import { rich } from "./RichText";

export function imgSrc(url: string | null): string | null {
  if (!url) return null;
  return `/api/img?u=${encodeURIComponent(url)}&v=2`;
}

export default function PostItem({ post, lang }: { post: Post; lang: "ar" | "en" }) {
  const img = imgSrc(post.image_url);
  const tags = (post.tags ?? []).slice(0, 1);
  return (
    <a className="item" href={`/${encodeURIComponent(post.slug)}`}>
      <span className="thumb">
        {img ? <img src={img} alt="" loading="lazy" decoding="async" /> : null}
      </span>
      <span className="text">
        <h3 dir="auto">{rich(post.title)}</h3>
        {post.summary ? <p dir="auto">{rich(post.summary)}</p> : null}
        <span className="meta">
          {post.kind ? <span className="badge">{post.kind}</span> : null}
          <span>{fmtDate(post.published_at ?? post.created_at, lang)}</span>
          {tags.length ? <span className="dot">·</span> : null}
          {tags.map((tag) => (
            <span key={tag}>{rich(tag)}</span>
          ))}
        </span>
      </span>
    </a>
  );
}
