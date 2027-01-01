# نبض — Nabd AI feed

Arabic-first AI feed with a Next.js 15 front end and a Supabase Postgres back end.

## Stack
- Next.js 15 (App Router, TypeScript), RTL Arabic dark UI
- Supabase (Postgres + REST), RLS: public read, writes via service role only

## Env vars
| Name | Where |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon (publishable) key, read-only under RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key, server-side only |
| `INGEST_TOKEN` | shared secret for `POST /api/ingest` |

## API
- `POST /api/ingest` — header `x-ingest-token: <INGEST_TOKEN>` (or `Authorization: Bearer`).
  Body: one post object, an array, or `{ "posts": [...] }`. Upserts on `source_url`. Returns `{ ok, id }` for a single post.
- `GET /api/posts?tag=&kind=&q=&page=&limit=` — paginated list.

## Pages
- `/` last 20 posts, tag + kind filters, search
- `/[slug]` post page with source link
- `/tags`, `/search`
