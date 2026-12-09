import { posts } from "@/lib/posts";

type Post = (typeof posts)[number];

export type SeriesEntry = {
  slug: string;
  title: string;
  shortTitle: string;
  number: number;
};

export type SeriesInfo = {
  name: string;
  entries: SeriesEntry[];
  index: number;
  prev?: SeriesEntry;
  next?: SeriesEntry;
};

const CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳";

function toNumber(token: string): number | undefined {
  const circled = CIRCLED.indexOf(token);
  if (circled >= 0) return circled + 1;
  const n = Number(token);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

// Series are marked in titles, either "[재현성 위기 ⑤] 제목" or "제목 — 김누리 비평 ②".
const PREFIX = /^\[(.+?)\s+([①-⑳]|\d+)\]\s*(.+)$/;
const SUFFIX = /^(.+?)\s*[—,]\s*([^—,]+?)\s+([①-⑳]|\d+)$/;

function parseSeries(post: Post) {
  const prefix = post.title.match(PREFIX);
  if (prefix) {
    const number = toNumber(prefix[2]);
    if (number) return { name: prefix[1].trim(), number, shortTitle: prefix[3].trim() };
  }
  const suffix = post.title.match(SUFFIX);
  if (suffix) {
    const number = toNumber(suffix[3]);
    if (number) return { name: suffix[2].trim(), number, shortTitle: suffix[1].trim() };
  }
  return undefined;
}

const seriesBySlug = new Map<string, { name: string; entry: SeriesEntry }>();
const seriesByName = new Map<string, SeriesEntry[]>();

for (const post of posts) {
  const parsed = parseSeries(post);
  if (!parsed) continue;
  const entry: SeriesEntry = {
    slug: post.slug,
    title: post.title,
    shortTitle: parsed.shortTitle,
    number: parsed.number,
  };
  seriesBySlug.set(post.slug, { name: parsed.name, entry });
  const list = seriesByName.get(parsed.name) ?? [];
  list.push(entry);
  seriesByName.set(parsed.name, list);
}

for (const list of seriesByName.values()) {
  list.sort((a, b) => a.number - b.number);
}

export function getSeriesForPost(slug: string): SeriesInfo | undefined {
  const found = seriesBySlug.get(slug);
  if (!found) return undefined;
  const entries = seriesByName.get(found.name) ?? [];
  if (entries.length < 2) return undefined;
  const index = entries.findIndex((e) => e.slug === slug);
  return {
    name: found.name,
    entries,
    index,
    prev: index > 0 ? entries[index - 1] : undefined,
    next: index < entries.length - 1 ? entries[index + 1] : undefined,
  };
}
