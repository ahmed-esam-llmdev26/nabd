import { db } from "@/lib/supabase";
import { getPrefs } from "@/lib/prefs";
import { t } from "@/lib/i18n";
import PageHeader from "@/components/PageHeader";
import TagChip from "@/components/TagChip";

export const dynamic = "force-dynamic";

export default async function TagsPage() {
  const [{ lang }, res] = await Promise.all([
    getPrefs(),
    db().from("posts").select("tags,kind").limit(5000),
  ]);
  const s = t(lang);
  const tagCount = new Map<string, number>();
  const kindCount = new Map<string, number>();
  for (const row of (res.data ?? []) as { tags: string[] | null; kind: string | null }[]) {
    for (const tag of row.tags ?? []) tagCount.set(tag, (tagCount.get(tag) ?? 0) + 1);
    if (row.kind) kindCount.set(row.kind, (kindCount.get(row.kind) ?? 0) + 1);
  }
  const tags = [...tagCount.entries()].sort((a, b) => b[1] - a[1]);
  const kinds = [...kindCount.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <main>
      <PageHeader title={s.tags} meta={`${tags.length} ${lang === "ar" ? "وسم" : "tags"}`} />

      {kinds.length ? (
        <section className="taggroup">
          <h2 className="group-label">{s.kind}</h2>
          <div className="chips is-wrapped">
            {kinds.map(([kind, n]) => (
              <TagChip key={kind} href={`/?kind=${encodeURIComponent(kind)}`} count={n}>
                {kind}
              </TagChip>
            ))}
          </div>
        </section>
      ) : null}

      <section className="taggroup">
        <h2 className="group-label">{s.allTags}</h2>
        <div className="chips is-wrapped">
          {tags.length ? (
            tags.map(([tag, n]) => (
              <TagChip key={tag} href={`/?tag=${encodeURIComponent(tag)}`} count={n}>
                {tag}
              </TagChip>
            ))
          ) : (
            <span className="empty">{s.noPosts}</span>
          )}
        </div>
      </section>
    </main>
  );
}
