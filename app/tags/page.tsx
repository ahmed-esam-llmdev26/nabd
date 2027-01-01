import { db } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function TagsPage() {
  const { data } = await db().from("posts").select("tags,kind").limit(5000);
  const tagCount = new Map<string, number>();
  const kindCount = new Map<string, number>();
  for (const row of (data ?? []) as { tags: string[] | null; kind: string | null }[]) {
    for (const t of row.tags ?? []) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);
    if (row.kind) kindCount.set(row.kind, (kindCount.get(row.kind) ?? 0) + 1);
  }
  const tags = [...tagCount.entries()].sort((a, b) => b[1] - a[1]);
  const kinds = [...kindCount.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <main>
      <h1>الوسوم</h1>
      <p className="sub">كل التصنيفات في الفيد</p>

      {kinds.length ? (
        <>
          <h2>النوع</h2>
          <div className="filters">
            {kinds.map(([k, n]) => (
              <a className="chip" key={k} href={`/?kind=${encodeURIComponent(k)}`}>
                {k} ({n})
              </a>
            ))}
          </div>
        </>
      ) : null}

      <h2>الوسوم</h2>
      <div className="filters">
        {tags.length ? (
          tags.map(([t, n]) => (
            <a className="chip" key={t} href={`/?tag=${encodeURIComponent(t)}`}>
              #{t} ({n})
            </a>
          ))
        ) : (
          <span className="sub">لسه مفيش وسوم.</span>
        )}
      </div>
    </main>
  );
}
