#!/usr/bin/env node
// Measure the docs collection for language-migration evidence.
// Usage: node scripts/measure-docs.mjs [reports/output.json]
// Writes a JSON inventory: document classification, size metrics, link errors.

import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outPath = resolve(process.cwd(), process.argv[2] ?? "reports/docs-inventory.json");

// Primary document categories. A document may list more than one.
const CATEGORY_BY_DIR = {
  "core": ["mandatory", "descriptive"],
  "roles": ["mandatory"],
  "checklists": ["mandatory"],
  "security": ["mandatory", "descriptive"],
  "backend": ["recommended", "descriptive"],
  "frontend": ["recommended", "descriptive"],
  "testing": ["recommended", "descriptive"],
  "stack": ["recommended", "descriptive"],
  "ai": ["recommended", "descriptive"],
  "operations": ["recommended", "descriptive"],
  "native": ["recommended", "descriptive"],
  "adapters": ["recommended", "descriptive"],
  "eval": ["recommended", "descriptive"],
  "templates": ["template"],
  "lessons": ["historical"],
  "legal": ["legal"],
  "language": ["mandatory", "configuration"],
  ".github": ["configuration"],
  "scripts": ["configuration"],
  "examples": ["recommended", "descriptive"],
};
const CATEGORY_BY_FILE = {
  "AGENTS.md": ["mandatory"],
  "SKILL.md": ["mandatory"],
  "CLAUDE.md": ["mandatory", "configuration"],
  "GEMINI.md": ["mandatory", "configuration"],
  ".github/copilot-instructions.md": ["mandatory", "configuration"],
  "README.md": ["descriptive"],
  "SETUP.md": ["recommended", "descriptive"],
  "MANIFEST.md": ["descriptive"],
  "RULE-OWNERS.md": ["mandatory", "descriptive"],
  "SECURITY.md": ["legal", "descriptive"],
  "CHANGELOG.md": ["historical"],
  "DECISIONS.md": ["historical", "mandatory"],
};

function categories(relFile) {
  if (CATEGORY_BY_FILE[relFile]) return CATEGORY_BY_FILE[relFile];
  const dir = relFile.includes("/") ? relFile.split("/")[0] : "";
  return CATEGORY_BY_DIR[dir] ?? ["descriptive"];
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === ".git" || entry === "node_modules") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const files = walk(root).map((f) => relative(root, f).split("\\").join("/"));
const mdFiles = files.filter((f) => f.endsWith(".md"));
const lineCount = (text) => text.split(/\r?\n/).length;

const linkRe = /\[[^\]]*\]\(([^)\s]+)\)/g;
const brokenLinks = [];
for (const file of mdFiles) {
  const text = readFileSync(join(root, file), "utf8");
  for (const match of text.matchAll(linkRe)) {
    let target = match[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    target = target.split("#")[0];
    if (!target) continue;
    const resolved = resolve(dirname(join(root, file)), decodeURIComponent(target));
    const relTarget = relative(root, resolved);
    if (relTarget === ".." || relTarget.startsWith("../") || !statSync(join(root, file)).isFile() || !exists(resolved)) {
      brokenLinks.push(`${file} -> ${match[1]}`);
    }
  }
}
function exists(p) {
  try { statSync(p); return true; } catch { return false; }
}

// Duplicate instruction lines: identical prose lines of 4+ words across the collection.
const seen = new Map();
let duplicateLines = 0;
for (const file of mdFiles) {
  for (const raw of readFileSync(join(root, file), "utf8").split(/\r?\n/)) {
    const line = raw.trim().replace(/^[-*>|#\d.\s]+/, "").replace(/[.,;:]$/, "");
    if (line.split(/\s+/).length < 4 || line.startsWith("```")) continue;
    const key = line.toLowerCase();
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
}
for (const count of seen.values()) if (count > 1) duplicateLines += count - 1;

const fileRows = [];
for (const file of mdFiles) {
  const text = readFileSync(join(root, file), "utf8");
  const lines = lineCount(text);
  const words = text.split(/\s+/).filter(Boolean).length;
  const sentences = (text.replace(/```[\s\S]*?```/g, " ").match(/[.!?](\s|$)/g) ?? []).length;
  const tokens = Math.round(Buffer.byteLength(text, "utf8") / 4);
  fileRows.push({ path: file, category: categories(file), lines, words, sentences, tokens });
}
const sum = (key) => fileRows.reduce((acc, row) => acc + row[key], 0);
const skills = files.filter((f) => /^skills\/[^/]+\/SKILL\.md$/.test(f));
const commit = execSync("git rev-parse HEAD", { cwd: root }).toString().trim();

const report = {
  generatedAt: new Date().toISOString(),
  commit,
  reference: "ASD-STE100 Issue 9 (writing-rules subset; see core/language-standard.md)",
  metrics: {
    documents: mdFiles.length,
    skills: skills.length,
    words: sum("words"),
    sentences: sum("sentences"),
    lines: sum("lines"),
    estimatedTokens: sum("tokens"),
    brokenLinks: brokenLinks.length,
    duplicateLines,
    testFailures: null, // filled from node --test output; not derivable here
    docCheckFailures: brokenLinks.length, // link subset only; full run recorded separately
  },
  brokenLinks,
  files: fileRows.sort((a, b) => a.path.localeCompare(b.path)),
};

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(report, null, 2) + "\n");
console.log(`Wrote ${relative(root, outPath)}: ${mdFiles.length} md files, ${skills.length} skills, ${sum("words")} words, ${sum("sentences")} sentences, ${sum("lines")} lines, ~${sum("tokens")} tokens, ${brokenLinks.length} broken links, ${duplicateLines} duplicate prose lines.`);
