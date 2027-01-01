import { notFound } from "next/navigation";
import { db } from "@/lib/supabase";
import type { Post } from "@/lib/types";
import { getPrefs } from "@/lib/prefs";
import { fmtDate, t } from "@/lib/i18n";
import { imgSrc } from "@/components/PostItem";
import PromptBox from "@/components/PromptBox";
import { rich } from "@/components/RichText";

export const dynamic = "force-dynamic";

async function getPost(slug: string): Promise<Post | null> {
  const { data, error } = await db().from("posts").select("*").eq("slug", slug).maybeSingle();
  if (error) {
    console.error("post query failed", error.message);
    return null;
  }
  return (data as Post) ?? null;
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [{ lang }, post] = await Promise.all([getPrefs(), getPost(decodeURIComponent(slug))]);
  if (!post) notFound();
  const s = t(lang);

  const body = post.body ?? "";
  const paragraphs = body.split(/\n{2,}/).filter((p) => p.trim().length > 0);
  const img = imgSrc(post.image_url);
  const promptText = (lang === "en" ? post.prompt_en : post.prompt) ?? post.prompt_en ?? post.prompt ?? "";

  return (
    <main className="article">
      <a href="/" className="sourcelink">← {s.back}</a>
      <h1 dir="auto">{rich(post.title)}</h1>
      <div className="meta">
        {post.kind ? <span className="badge">{post.kind}</span> : null}
        <span>{fmtDate(post.published_at ?? post.created_at, lang)}</span>
        {(post.tags ?? []).slice(0, 3).map((tag) => (
          <a key={tag} href={`/?tag=${encodeURIComponent(tag)}`}>{tag}</a>
        ))}
      </div>

      {img ? (
        <div className="hero">
          <img src={img} alt="" decoding="async" />
        </div>
      ) : null}

      {promptText ? (
        <PromptBox
          text={promptText}
          title={s.promptTitle}
          hint={s.promptHint}
          copyLabel={s.copy}
          copiedLabel={s.copied}
        />
      ) : null}

      {post.summary ? <p className="body" dir="auto" style={{ opacity: 0.85 }}>{rich(post.summary)}</p> : null}

      <div className="body">
        {paragraphs.length ? (
          paragraphs.map((p, i) => <p key={i} dir="auto">{rich(p)}</p>)
        ) : (
          <p>{post.summary ?? ""}</p>
        )}
      </div>

      {post.source_url ? (
        <p style={{ marginTop: 26 }}>
          <a className="sourcelink" href={post.source_url} target="_blank" rel="noreferrer noopener">
            {s.openSource} ↗
          </a>
        </p>
      ) : null}
    </main>
  );
}
