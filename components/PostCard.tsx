import type { Lang, Post } from "@/lib/types";
import { content } from "@/lib/content";
import RichText from "./RichText";
import MetaRow from "./MetaRow";

/* Stored cover when there is one, otherwise a card rendered from the post itself. */
export function imgSrc(url: string | null, slug: string, lang: Lang): string {
  if (!url) return `/api/cover?slug=${encodeURIComponent(slug)}&lang=${lang}&v=1`;
  return `/api/img?u=${encodeURIComponent(url)}&v=3`;
}

/* Feed card: image, title (2 lines), one-line summary, meta row. */
export default function PostCard({ post, lang }: { post: Post; lang: Lang }) {
  const c = content(post, lang);
  const img = imgSrc(post.image_url, post.slug, lang);
  return (
    <a className="item" href={`/${encodeURIComponent(post.slug)}`}>
      <span className="thumb">
        <img src={img} alt="" loading="lazy" decoding="async" />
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
