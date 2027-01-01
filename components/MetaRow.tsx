import type { Lang, Post } from "@/lib/types";
import { fmtDate } from "@/lib/i18n";
import TagChip from "./TagChip";

/*
  Meta row: type badge, date, tags.
  card  — compact, tags are plain text (the card is itself a link)
  full  — article header, tags are links
*/
export default function MetaRow({
  post,
  lang,
  variant = "card",
  tags = 1,
}: {
  post: Post;
  lang: Lang;
  variant?: "card" | "full";
  tags?: number;
}) {
  const list = (post.tags ?? []).slice(0, tags);
  const linkTags = variant === "full";
  return (
    <div className={"meta meta-" + variant}>
      {post.kind ? <span className="badge">{post.kind}</span> : null}
      <span className="meta-date">{fmtDate(post.published_at ?? post.created_at, lang)}</span>
      {list.map((tag) => (
        <TagChip key={tag} href={linkTags ? `/?tag=${encodeURIComponent(tag)}` : undefined}>
          {tag}
        </TagChip>
      ))}
    </div>
  );
}
