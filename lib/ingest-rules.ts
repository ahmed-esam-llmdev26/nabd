/* The feed has one content shape. These rules are what /api/ingest enforces and
   what /api/ingest/check reports against. */

export const REQUIRED_TEXT = [
  "title",
  "title_en",
  "summary",
  "summary_en",
  "body",
  "body_en",
  "prompt",
  "prompt_en",
] as const;

export const REQUIRED_OTHER = ["tags", "kind"] as const;

/* Anything naming the user, his employer or his university. */
const BLOCK_LATIN = ["benchmatrix", "ahmed esam", "ahmed essam", "ahmed-esam", "ahmedesam"];
const BLOCK_ARABIC = ["أحمد عصام", "احمد عصام"];

/* Whole-word matches only: "nti" must not fire inside "initial" or "attention". */
const BLOCK_WORDS_LATIN = ["nti"];

/* Markers of the old colloquial drop format. Whole Arabic words only. */
const COLLOQUIAL = [
  "مش",
  "مفيش",
  "اللي",
  "بتاع",
  "بتاعت",
  "عشان",
  "كمان",
  "دلوقتي",
  "ماجربتوش",
  "مجرّبتوش",
  "إنت",
  "انت",
  "عليك",
  "جهازك",
  "لك",
  "أنا",
  "انا",
  "خالص",
  "برضه",
  "طب",
  "بيشتغل",
  "بتشتغل",
  "بيعمل",
  "بتعمل",
  "هتلاقي",
  "هتشغل",
  "هتستخدم",
  "عايز",
  "عاوز",
  "كده",
  "زي",
  "بقى",
  "لسه",
];

function escapeRe(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const AR = "\\u0600-\\u06FF";
const arabicWord = (w: string) => new RegExp(`(^|[^${AR}])${escapeRe(w)}([^${AR}]|$)`);

export const TEXT_FIELDS = [
  "title",
  "title_en",
  "summary",
  "summary_en",
  "body",
  "body_en",
  "prompt",
  "prompt_en",
  "kind",
  "license",
  "size",
  "arabic",
] as const;

/* Every problem that stops this post being published, empty when it is fine. */
export function checkPost(post: Record<string, unknown>): string[] {
  const problems: string[] = [];

  for (const field of REQUIRED_TEXT) {
    const value = post[field];
    if (typeof value !== "string" || !value.trim()) {
      problems.push(`${field} is required`);
    }
  }

  const kind = post.kind;
  if (typeof kind !== "string" || !kind.trim()) problems.push("kind is required");

  const tags = post.tags;
  const list = Array.isArray(tags)
    ? tags.map((t) => String(t).trim()).filter(Boolean)
    : typeof tags === "string"
      ? tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];
  if (list.length === 0) problems.push("tags is required");
  const bad = list.filter((t) => !/^[\x20-\x7E]+$/.test(t));
  if (bad.length) problems.push(`tags must be ASCII English: ${bad.join(", ")}`);

  for (const field of TEXT_FIELDS) {
    const value = post[field];
    if (typeof value !== "string" || !value) continue;
    const lower = value.toLowerCase();

    for (const term of BLOCK_LATIN) {
      if (lower.includes(term)) problems.push(`${field} contains a blocked name: ${term}`);
    }
    for (const term of BLOCK_WORDS_LATIN) {
      if (new RegExp(`\\b${escapeRe(term)}\\b`, "i").test(value)) {
        problems.push(`${field} contains a blocked name: ${term}`);
      }
    }
    for (const term of BLOCK_ARABIC) {
      if (value.includes(term)) problems.push(`${field} contains a blocked name: ${term}`);
    }
    for (const term of COLLOQUIAL) {
      if (arabicWord(term).test(value)) {
        problems.push(`${field} uses the old colloquial register: ${term}`);
      }
    }
  }

  return [...new Set(problems)];
}
