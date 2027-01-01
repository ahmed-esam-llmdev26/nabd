import type { Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import Nav from "./Nav";
import Prefs from "./Prefs";
import TagChip from "./TagChip";

/* Desktop sidebar: brand, primary nav, top tags, preferences. */
export default function Sidebar({
  lang,
  theme,
  tags,
}: {
  lang: Lang;
  theme: "dark" | "light";
  tags: string[];
}) {
  const s = t(lang);
  return (
    <aside className="side">
      <a className="brand" href="/">
        <b>{s.brand}</b>
        <span>{s.tagline}</span>
      </a>
      <Nav labels={{ feed: s.feed, tags: s.tags, search: s.search }} />
      {tags.length ? (
        <div className="sidetags">
          <span className="sidetags-label">{s.topTags}</span>
          <div className="sidetags-list">
            {tags.map((tag) => (
              <TagChip key={tag} href={`/?tag=${encodeURIComponent(tag)}`}>
                {tag}
              </TagChip>
            ))}
          </div>
        </div>
      ) : null}
      <Prefs lang={lang} theme={theme} />
    </aside>
  );
}
