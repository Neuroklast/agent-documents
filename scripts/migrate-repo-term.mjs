// One-off migration helper: replace informal "repo" family terms in Markdown prose only.
// Skips fenced blocks and inline code spans. Run once, then review the diff.
import { readFileSync, writeFileSync } from "node:fs";

const files = process.argv.slice(2);
const REPL = [
  [/\brepo-wide\b/g, "repository-wide"],
  [/\brepo-specific\b/g, "repository-specific"],
  [/\brepo's\b/g, "repository's"],
  [/\brepos\b/g, "repositories"],
  [/\brepo\b/g, "repository"],
];
for (const file of files) {
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(```|~~~)/.test(lines[i])) { inFence = !inFence; continue; }
    if (inFence) continue;
    const parts = lines[i].split(/(`[^`]*`)/); // keep inline code spans intact
    lines[i] = parts.map((p, idx) => (idx % 2 === 1 ? p : REPL.reduce((s, [re, to]) => s.replace(re, to), p))).join("");
  }
  writeFileSync(file, lines.join("\n"));
  console.log("migrated", file);
}
