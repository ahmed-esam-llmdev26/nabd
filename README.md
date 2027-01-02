# مرصد — Marsad AI feed

Arabic-first AI feed. Next.js 15 (App Router, TypeScript) + Supabase Postgres, RTL/LTR, dark/light, laptop grid + mobile bottom-nav layout.

## Stack
- Next.js 15, React 19, plain CSS design system (no UI kit)
- Supabase (Postgres + Storage + REST). RLS: public read, writes via service role only
- Deployed on Render; public entry point is a Cloudflare Worker reverse proxy

## Env vars
| Name | Where |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key (read-only under RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key, server-side only |
| `INGEST_TOKEN` | shared secret for `POST /api/ingest` |

## Routes
- `/` feed, filters by tag and kind, search, pagination
- `/[slug]` post: cover image, ready-to-copy agent prompt, body, source link
- `/tags`, `/search`
- `GET /api/posts?tag=&kind=&q=&page=&limit=`
- `POST /api/ingest` — `x-ingest-token` header; upsert on `source_url`
- `GET /api/health` — `{ ok, db, posts, ms }`
- `GET /api/img?u=<storage url>` — serves cover images through the site origin
- `GET /api/prefs?lang=&theme=&next=` — language/theme switch (cookies)

## Data
`posts(id, slug, title, summary, body, kind, license, source_url, tags[], published_at, created_at, updated_at, image_url, prompt, prompt_en)`

Cover images live in the public Supabase Storage bucket `covers`, one 800×420 JPEG per post id.
