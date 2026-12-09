// Detects and fixes Markdown bold (**...**) that fails to render in MDX.
//
// Two patterns come up repeatedly in AI-assisted Korean drafts:
//   1. Bold inside an inline code span: `"**용어**"` renders as a gray code box
//      with the asterisks visible.
//   2. Bold whose edge is punctuation, glued to a letter outside:
//      **「오적」**을, **아르고스(Argos)**입니다, 는**“인용”**
//      CommonMark cannot close (or open) the bold there, so ** shows literally.
//
// Usage:
//   node scripts/fix-bold.mjs           # report problems, exit 1 if any
//   node scripts/fix-bold.mjs --fix     # rewrite files in place
//   node scripts/fix-bold.mjs --fix path/to/file.mdx   # specific files only

import fs from "node:fs";
import path from "node:path";

const ROOTS = ["content", "drafts"];
const WORD = /[\p{L}\p{N}]/u;
const PUNCT = /[\p{P}\p{S}]/u;
const PAIRS = {
  "「": "」", "『": "』", "‘": "’", "“": "”", '"': '"', "'": "'",
  "《": "》", "〈": "〉", "(": ")", "[": "]", "<": ">",
};

function listMdx(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name.startsWith(".") ? [] : listMdx(p);
    return e.name.endsWith(".mdx") || e.name.endsWith(".md") ? [p] : [];
  });
}

function fixBoldSpan(inner, prev, next) {
  const closeBad = next && WORD.test(next) && PUNCT.test(inner.at(-1));
  const openBad = prev && WORD.test(prev) && PUNCT.test(inner[0]);
  if (!closeBad && !openBad) return null;

  // 「오적」 / ‘이산가족’ / “인용” → move both brackets outside the bold.
  const first = inner[0];
  if (PAIRS[first] && inner.at(-1) === PAIRS[first] && inner.length > 2) {
    return `${first}**${inner.slice(1, -1)}**${PAIRS[first]}`;
  }
  // 아르고스(Argos) → **아르고스**(Argos)
  if (closeBad && inner.endsWith(")")) {
    const i = inner.lastIndexOf("(");
    if (i > 0 && WORD.test(inner[i - 1]) && !openBad) {
      return `**${inner.slice(0, i)}**${inner.slice(i)}`;
    }
  }
  // Generic: move leading/trailing punctuation outside the bold.
  let lead = "";
  let body = inner;
  let trail = "";
  if (openBad) {
    while (body && PUNCT.test(body[0])) { lead += body[0]; body = body.slice(1); }
  }
  if (closeBad) {
    while (body && PUNCT.test(body.at(-1))) { trail = body.at(-1) + trail; body = body.slice(0, -1); }
  }
  if (!body.trim()) return null;
  return `${lead}**${body}**${trail}`;
}

function processLine(line) {
  const problems = [];
  // 1. Unwrap inline code spans that contain bold markers.
  let out = line.replace(/`([^`\n]*\*\*[^`\n]*)`/g, (m, inner) => {
    problems.push(`code-span: ${m}`);
    return inner;
  });
  // 2. Fix bold spans whose punctuation edge touches a letter.
  out = out.replace(/\*\*([^*\n]+?)\*\*/g, (m, inner, offset, str) => {
    const fixed = fixBoldSpan(inner, str[offset - 1], str[offset + m.length]);
    if (fixed === null) return m;
    problems.push(`punct-edge: ${str.slice(Math.max(0, offset - 3), offset + m.length + 3)}`);
    return fixed;
  });
  return { out, problems };
}

function processFile(file) {
  const text = fs.readFileSync(file, "utf8");
  const lines = text.split("\n");
  let inFence = false;
  let inFrontmatter = lines[0]?.replace(/^﻿/, "").trim() === "---";
  const found = [];
  const result = lines.map((line, i) => {
    if (inFrontmatter) {
      if (i > 0 && line.trim() === "---") inFrontmatter = false;
      return line;
    }
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; return line; }
    if (inFence || !line.includes("**")) return line;
    const { out, problems } = processLine(line);
    problems.forEach((p) => found.push(`${file}:${i + 1}  ${p}`));
    return out;
  });
  return { found, fixed: result.join("\n"), changed: result.join("\n") !== text };
}

const args = process.argv.slice(2);
const fix = args.includes("--fix");
const targets = args.filter((a) => !a.startsWith("--"));
const files = targets.length ? targets : ROOTS.flatMap(listMdx);

let total = 0;
for (const file of files) {
  const { found, fixed, changed } = processFile(file);
  if (!found.length) continue;
  total += found.length;
  found.forEach((f) => console.log(f));
  if (fix && changed) fs.writeFileSync(file, fixed, "utf8");
}

if (total === 0) {
  console.log("fix-bold: no broken bold found.");
} else if (fix) {
  console.log(`fix-bold: fixed ${total} place(s).`);
} else {
  console.log(`fix-bold: ${total} place(s) found. Run with --fix to repair.`);
  process.exit(1);
}
