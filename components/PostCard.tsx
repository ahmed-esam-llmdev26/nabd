import type { Lang, Post } from "@/lib/types";
import { content } from "@/lib/content";
import RichText from "./RichText";
import MetaRow from "./MetaRow";

export function imgSrc(url: string | null): string | null {
  if (!url) return null;
  return `/api/img?u=${encodeURIComponent(url)}&v=2`;
}

/* Feed card: image, title (2 lines), one-line summary, meta row. */
export default function PostCard({ post, lang }: { post: Post; lang: Lang }) {
  const c = content(post, lang);
  const img = imgSrc(post.image_url);
  return (
    <a className="item" href={`/${encodeURIComponent(post.slug)}`}>
      <span className="thumb">
        {img ? <img src={img} alt="" loading="lazy" decoding="async" /> : null}
      </span>
      <span className="text">
        <h3 dir="auto">
          <RichText text={c.title} />
        </h3>
        {c.summary ? (
          <p dir="auto">
            <RichText text={c.summary} />
          </p>
        ) : null}
        <MetaRow post={post} lang={lang} variant="card" tags={1} />
      </span>
    </a>
  );
}
