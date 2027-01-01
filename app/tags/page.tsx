import { db } from "@/lib/supabase";
import { getPrefs } from "@/lib/prefs";
import { t } from "@/lib/i18n";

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
    for (const tg of row.tags ?? []) tagCount.set(tg, (tagCount.get(tg) ?? 0) + 1);
    if (row.kind) kindCount.set(row.kind, (kindCount.get(row.kind) ?? 0) + 1);
  }
  const tags = [...tagCount.entries()].sort((a, b) => b[1] - a[1]);
  const kinds = [...kindCount.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <main>
      <div className="pagehead">
        <h1>{s.tags}</h1>
        <p>{tags.length} {lang === "ar" ? "وسم" : "tags"}</p>
      </div>

      {kinds.length ? (
        <>
          <h2 style={{ fontSize: 14, color: "var(--muted)", fontWeight: 600, margin: "8px 0" }}>{s.kind}</h2>
          <div className="chips" style={{ flexWrap: "wrap", overflow: "visible" }}>
            {kinds.map(([k, n]) => (
              <a className="chip" key={k} href={`/?kind=${encodeURIComponent(k)}`}>
                {k} {n}
              </a>
            ))}
          </div>
        </>
      ) : null}

      <h2 style={{ fontSize: 14, color: "var(--muted)", fontWeight: 600, margin: "20px 0 8px" }}>{s.allTags}</h2>
      <div className="chips" style={{ flexWrap: "wrap", overflow: "visible" }}>
        {tags.length ? (
          tags.map(([tg, n]) => (
            <a className="chip" key={tg} href={`/?tag=${encodeURIComponent(tg)}`}>
              {tg} {n}
            </a>
          ))
        ) : (
          <span className="empty">{s.noPosts}</span>
        )}
      </div>
    </main>
  );
}
