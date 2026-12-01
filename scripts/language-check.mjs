// AXON language checks: deterministic diagnostics for the ASD-STE100 writing-rules subset.
// Exported for scripts/check-docs.mjs and tests. No external dependency, no LLM.
// Severity model: error = checker verifies it reliably; warning = needs human review.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const STE_PROCEDURAL_LIMIT = 20; // ASD-STE100 procedural sentence limit (words)
export const STE_DESCRIPTIVE_LIMIT = 25; // ASD-STE100 descriptive sentence limit (words)
const ERROR_WORD_LIMIT = 45; // over this a long sentence is a deterministic error
const AMBIGUOUS = [
  "as appropriate", "as needed", "best practice", "best practices", "make it robust",
  "use common sense", "ensure quality", "handle it properly", "optimize where possible",
  "where possible", "and so on", "etc.", "properly", "appropriately", "reasonably",
  "significantly", "adequately", "sufficiently", "user-friendly", "cleanly", "robust",
];
// Precompiled once; regex construction inside the per-sentence loop was the hot path.
const AMBIGUOUS_RES = AMBIGUOUS.map((phrase) => ({
  phrase,
  re: new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"),
}));
const PASSIVE_RE = /\b(is|are|was|were|be|been|being)\s+(\w+ed|\w+en|given|taken|done|made|set|run|kept)\b/i;
const COMPOUND_RE = /\band then\b|;\s|\bafter that\b|,\s*then\s/i;
const UNCLEAR_RE = /\b(this|it|they)\s+(should|must|will|can|may)\b/i;
const SENTENCE_SPLIT = /(?<=[.!?])\s+(?=[A-Z`*"'\-([\d])/;
// Abbreviation dots must not split a sentence (they are not sentence ends).
const ABBREV_DOT = /\b(e\.g|i\.e|vs|cf)\./gi;

export const KNOWN_CHECKS = [
  "sentence-length", "ambiguous-expression", "passive-voice",
  "compound-instruction", "term-consistency", "unclear-reference", "unclosed-fence",
];

function diag(file, line, column, rule, severity, message, suggestion) {
  return { file, line, column, rule, severity, message, suggestion };
}

// --- Protected-span masking (same length as the original text) --------------

function maskInlineSpans(line) {
  let out = line;
  // Inline code spans.
  out = out.replace(/`[^`]*`/g, (m) => " ".repeat(m.length));
  // Images and autolinks.
  out = out.replace(/!\[[^\]]*\]\([^)]*\)/g, (m) => " ".repeat(m.length));
  // Link targets: keep the link text, mask the target and parens.
  out = out.replace(/\[[^\]]*\]\([^)]*\)/g, (m) => {
    const text = m.match(/\[([^\]]*)\]/)?.[1] ?? "";
    return text + " ".repeat(m.length - text.length);
  });
  // Bare URLs.
  out = out.replace(/https?:\/\/\S+/g, (m) => " ".repeat(m.length));
  // HTML tags and attributes.
  out = out.replace(/<[^>]*>/g, (m) => " ".repeat(m.length));
  return out;
}

// A fenced block or frontmatter section yields no units; prose lines yield units.
function segment(text) {
  const lines = text.split(/\r?\n/);
  const units = []; // { line, text }
  const extra = []; // diagnostics found during segmentation
  let i = 0;

  // YAML frontmatter: protect all values except the description.
  if (lines[0]?.trim() === "---") {
    let end = 1;
    while (end < lines.length && lines[end].trim() !== "---") end++;
    if (end < lines.length) {
      for (let f = 1; f < end; f++) {
        const desc = lines[f].match(/^description:\s*(.*)$/);
        if (desc) {
          const value = maskInlineSpans(desc[1]);
          if (value.trim()) units.push({ line: f + 1, text: value, frontmatter: true });
        }
      }
      i = end + 1;
    }
  }

  let inFence = false;
  let fenceStart = 0;
  for (; i < lines.length; i++) {
    const raw = lines[i];
    const open = raw.match(/^\s*(```+|~~~+)/);
    if (open) {
      if (!inFence) { inFence = true; fenceStart = i + 1; }
      else if (raw.trim().startsWith(open[1][0])) inFence = false;
      continue;
    }
    if (inFence) continue;
    const masked = maskInlineSpans(raw);
    const stripped = masked.replace(/^\s*(?:[-*+]\s+|\d+[.)]\s+|>\s?)/, "");
    if (/^\s*\|/.test(masked)) {
      // Table row: each cell is its own prose unit; pipes must not count as words.
      for (const cell of masked.split("|")) {
        if (cell.trim()) units.push({ line: i + 1, text: cell.trim() });
      }
      continue;
    }
    if (/^\s*#{1,6}\s/.test(masked) || /^\s*[-*+]\s|\d+[.)]\s|>\s?/.test(raw)) {
      if (masked.trim()) units.push({ line: i + 1, text: masked });
      continue;
    }
    if (stripped.trim()) units.push({ line: i + 1, text: stripped });
  }
  if (inFence) extra.push({ line: fenceStart, unclosed: true });
  return { units, extra };
}

function splitSentences(unitText) {
  const masked = unitText.trim().replace(ABBREV_DOT, (m) => m.slice(0, -1) + "\u0001");
  return masked.split(SENTENCE_SPLIT).map((s) => s.replace(/\u0001/g, "."));
}

function countWords(sentence) {
  return sentence.trim().split(/\s+/).filter(Boolean).length;
}

// --- Document analysis ------------------------------------------------------

export function analyze(text, file = "input.md") {
  const diagnostics = [];
  const { units, extra } = segment(text);
  for (const { line, unclosed } of extra) {
    diagnostics.push(diag(file, line, 1, "unclosed-fence", "warning",
      "Fenced code block is not closed; the rest of the file is treated as code.",
      "Close the fence with the same marker."));
  }
  for (const unit of units) {
    const sentences = splitSentences(unit.text);
    for (const sentence of sentences) {
      const words = countWords(sentence);
      const column = unit.text.indexOf(sentence.slice(0, 24)) + 1 || 1;
      if (words > ERROR_WORD_LIMIT) {
        diagnostics.push(diag(file, unit.line, column, "sentence-length",
          unit.frontmatter ? "warning" : "error",
          `Sentence has ${words} words (limit ${ERROR_WORD_LIMIT}).`,
          "Split the sentence; keep one instruction per sentence."));
      } else if (words > STE_DESCRIPTIVE_LIMIT) {
        diagnostics.push(diag(file, unit.line, column, "sentence-length", "warning",
          `Sentence has ${words} words (STE descriptive limit ${STE_DESCRIPTIVE_LIMIT}).`,
          "Split the sentence or shorten it; keep necessary conditions with the instruction."));
      }
      const lower = sentence.toLowerCase();
      for (const { phrase, re } of AMBIGUOUS_RES) {
        if (re.test(sentence)) {
          diagnostics.push(diag(file, unit.line, column, "ambiguous-expression", "warning",
            `Possible ambiguous expression: "${phrase}".`,
            "Replace with a measurable condition, or record the ambiguity in language/exceptions.json."));
        }
      }
      if (PASSIVE_RE.test(sentence)) {
        diagnostics.push(diag(file, unit.line, column, "passive-voice", "warning",
          "Possible passive voice in a procedural sentence.",
          "Use active voice and a clear subject."));
      }
      if (COMPOUND_RE.test(sentence)) {
        diagnostics.push(diag(file, unit.line, column, "compound-instruction", "warning",
          "Possible compound instruction.",
          "Split into separate sentences; keep one primary instruction per sentence."));
      }
      if (UNCLEAR_RE.test(sentence)) {
        diagnostics.push(diag(file, unit.line, column, "unclear-reference", "warning",
          "Possible unclear reference (this/it/they plus modal).",
          "Name the referent directly."));
      }
      if (TERM_MATCHERS) {
        for (const { term, avoid, re } of TERM_MATCHERS) {
          if (re.test(sentence)) {
            diagnostics.push(diag(file, unit.line, column, "term-consistency", "warning",
              `Term "${avoid}" in a context registered to "${term}".`,
              `Use "${term}".`));
          }
        }
      }
    }
  }
  return { diagnostics };
}

// Terminology register is loaded once; analyze() uses precompiled matchers for term-consistency.
// Default: the repository register next to the module; check-docs may reload it via loadTerminology().
let TERM_MATCHERS = null;
function setTerminology(entries) {
  TERM_MATCHERS = Array.isArray(entries)
    ? entries.flatMap((entry) => (entry.avoidTerms ?? []).map((avoid) => ({
        term: entry.term, avoid,
        re: new RegExp(`\\b${avoid.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"),
      })))
    : null;
}
try {
  setTerminology(JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "..", "language", "terminology.json"), "utf8")));
} catch { TERM_MATCHERS = null; } // missing register: term-consistency stays off until check-docs loads it
export function loadTerminology(path) {
  const entries = JSON.parse(readFileSync(path, "utf8"));
  setTerminology(entries);
  return entries;
}

// --- Register and exception registry checks (deterministic -> errors) -------

const TERM_FIELDS = ["term", "pos", "definition", "permittedForms", "avoidTerms", "category", "reason"];

export function checkRegister(jsonText) {
  const out = [];
  let entries;
  try {
    entries = JSON.parse(jsonText);
  } catch (error) {
    return [diag("language/terminology.json", 1, 1, "register-format", "error",
      `Terminology register is not valid JSON: ${error.message}`, "Repair the JSON syntax.")];
  }
  if (!Array.isArray(entries)) {
    return [diag("language/terminology.json", 1, 1, "register-format", "error",
      "Terminology register must be a JSON array.", "Use an array of term objects.")];
  }
  const seen = new Map();
  entries.forEach((entry, index) => {
    if (!entry || typeof entry !== "object") {
      out.push(diag("language/terminology.json", index + 1, 1, "register-format", "error",
        `Entry ${index} is not an object.`, "Use an object with the required fields."));
      return;
    }
    for (const field of TERM_FIELDS) {
      if (!(field in entry)) {
        out.push(diag("language/terminology.json", index + 1, 1, "register-format", "error",
          `Entry "${entry.term ?? index}" is missing field "${field}".`, `Add the "${field}" field.`));
      }
    }
    if (typeof entry.term === "string" && entry.term) {
      const key = entry.term.toLowerCase();
      if (seen.has(key)) {
        out.push(diag("language/terminology.json", index + 1, 1, "register-duplicate", "error",
          `Duplicate terminology entry: "${entry.term}".`, "Keep one entry per term."));
      }
      seen.set(key, true);
    }
  });
  return out;
}

const EXCEPTION_FIELDS = ["file", "check", "reason", "scope", "reviewer", "reviewCondition"];

export function checkExceptions(jsonText, { fileExists = () => true } = {}) {
  const out = [];
  let entries;
  try {
    entries = JSON.parse(jsonText);
  } catch (error) {
    return [diag("language/exceptions.json", 1, 1, "exception-format", "error",
      `Exception registry is not valid JSON: ${error.message}`, "Repair the JSON syntax.")];
  }
  if (!Array.isArray(entries)) {
    return [diag("language/exceptions.json", 1, 1, "exception-format", "error",
      "Exception registry must be a JSON array.", "Use an array of exception objects.")];
  }
  entries.forEach((entry, index) => {
    if (!entry || typeof entry !== "object") {
      out.push(diag("language/exceptions.json", index + 1, 1, "exception-format", "error",
        `Exception ${index} is not an object.`, "Use an object with the required fields."));
      return;
    }
    const missing = EXCEPTION_FIELDS.filter((field) => typeof entry[field] !== "string" || !entry[field]);
    if (missing.length) {
      out.push(diag("language/exceptions.json", index + 1, 1, "exception-format", "error",
        `Exception for "${entry.file ?? index}" is missing field(s): ${missing.join(", ")}.`,
        `Add the missing field(s): ${missing.join(", ")}.`));
    }
    if (typeof entry.file === "string" && entry.file && !fileExists(entry.file)) {
      out.push(diag("language/exceptions.json", index + 1, 1, "exception-file", "error",
        `Exception references a missing file: "${entry.file}".`, "Remove the exception or fix the path."));
    }
    if (typeof entry.check === "string" && entry.check && entry.check !== "*"
      && !KNOWN_CHECKS.includes(entry.check)) {
      out.push(diag("language/exceptions.json", index + 1, 1, "exception-check", "error",
        `Exception references an unknown check: "${entry.check}".`,
        `Use one of: ${KNOWN_CHECKS.join(", ")}, or "*".`));
    }
  });
  return out;
}

// --- CLI entry used by check-docs.mjs ---------------------------------------

export function runLanguageChecks(root, rel, readMd, pushError, pushWarning) {
  // Registry files first.
  const registerPath = join(root, "language", "terminology.json");
  const exceptionsPath = join(root, "language", "exceptions.json");
  if (!existsSync(registerPath)) {
    pushError("language: language/terminology.json is missing");
  } else {
    try {
      const terms = loadTerminology(registerPath);
      for (const d of checkRegister(JSON.stringify(terms))) pushError(`${d.file}: ${d.rule}: ${d.message}`);
    } catch (error) {
      pushError(`language: language/terminology.json: ${error.message}`);
    }
  }
  let exceptions = [];
  if (!existsSync(exceptionsPath)) {
    pushError("language: language/exceptions.json is missing");
  } else {
    try {
      exceptions = JSON.parse(readFileSync(exceptionsPath, "utf8"));
      const fileExists = (f) => existsSync(resolve(root, f));
      for (const d of checkExceptions(JSON.stringify(exceptions), { fileExists })) {
        pushError(`${d.file}: ${d.rule}: ${d.message}`);
      }
    } catch (error) {
      pushError(`language: language/exceptions.json: ${error.message}`);
    }
  }
  // Exempt documents from the exception registry: "*" skips the file; named checks skip that rule.
  const entries = Array.isArray(exceptions) ? exceptions : [];
  const fileExempt = new Set(entries.filter((e) => e && e.check === "*").map((e) => String(e.file).replace(/\\/g, "/")));
  const checkExempt = new Map();
  for (const e of entries) {
    if (!e || e.check === "*" || typeof e.file !== "string") continue;
    const key = e.file.replace(/\\/g, "/");
    if (!checkExempt.has(key)) checkExempt.set(key, new Set());
    checkExempt.get(key).add(e.check);
  }
  for (const file of readMd()) {
    if (fileExempt.has(rel(file))) continue;
    const skipRules = checkExempt.get(rel(file)) ?? new Set();
    let text;
    try {
      text = readFileSync(file, "utf8");
    } catch (error) {
      pushError(`language: cannot read ${rel(file)}: ${error.message}`);
      continue;
    }
    try {
      const { diagnostics } = analyze(text, rel(file));
      for (const d of diagnostics) {
        if (skipRules.has(d.rule)) continue;
        const message = `${rel(file)}:${d.line}:${d.column} ${d.rule}: ${d.message} (${d.suggestion})`;
        if (d.severity === "error") pushError(message);
        else if (d.severity === "warning") pushWarning(message);
      }
    } catch (error) {
      pushError(`language: analysis failed for ${rel(file)}: ${error.message}`);
    }
  }
}
