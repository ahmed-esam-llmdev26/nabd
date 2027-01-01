export type Post = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  body: string | null;
  kind: string | null;
  license: string | null;
  source_url: string | null;
  tags: string[] | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  image_url: string | null;
  prompt: string | null;
  prompt_en: string | null;
};
