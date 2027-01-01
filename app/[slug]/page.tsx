import { notFound } from "next/navigation";
import { db } from "@/lib/supabase";
import type { Post } from "@/lib/types";
import { getPrefs } from "@/lib/prefs";
import { t } from "@/lib/i18n";
import { content, facts, paragraphs } from "@/lib/content";
import { imgSrc } from "@/components/PostCard";
import MetaRow from "@/components/MetaRow";
import FactsRow from "@/components/FactsRow";
import PromptBlock from "@/components/PromptBlock";
import RichText from "@/components/RichText";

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
  const c = content(post, lang);
  const blocks = paragraphs(c.body);
  const img = imgSrc(post.image_url);

  return (
    <article className="article">
      <a href="/" className="sourcelink">
        ← {s.back}
      </a>
      <h1 dir="auto">
        <RichText text={c.title} />
      </h1>
      <MetaRow post={post} lang={lang} variant="full" tags={3} />

      {img ? (
        <div className="hero">
          <img src={img} alt="" decoding="async" />
        </div>
      ) : null}

      <FactsRow items={facts(post, lang)} />

      {c.summary ? (
        <p className="lede" dir="auto">
          <RichText text={c.summary} />
        </p>
      ) : null}

      {blocks.length ? (
        <div className="body">
          {blocks.map((block, i) => (
            <p key={i} dir="auto">
              <RichText text={block} />
            </p>
          ))}
        </div>
      ) : null}

      {c.prompt ? (
        <PromptBlock
          text={c.prompt}
          title={s.promptTitle}
          hint={s.promptHint}
          copyLabel={s.copy}
          copiedLabel={s.copied}
          dir={lang === "ar" ? "rtl" : "ltr"}
        />
      ) : null}

      {post.source_url ? (
        <p className="sourcerow">
          <a className="sourcelink" href={post.source_url} target="_blank" rel="noreferrer noopener">
            {s.openSource} ↗
          </a>
        </p>
      ) : null}
    </article>
  );
}
