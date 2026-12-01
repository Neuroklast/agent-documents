// Tests for the AXON language checks (ASD-STE100 writing-rules subset).
// Run with: node --test
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { analyze, checkRegister, checkExceptions, runLanguageChecks, KNOWN_CHECKS } from "./language-check.mjs";

const ERROR = "error";
const WARNING = "warning";
function rules(diagnostics) { return diagnostics.map((d) => d.rule); }
function byRule(diagnostics, rule) { return diagnostics.filter((d) => d.rule === rule); }

test("short imperative instruction produces no diagnostics", () => {
  const out = analyze("Run the required tests.\n");
  assert.deepEqual(out.diagnostics, []);
});

test("sentence over the error word limit produces an error", () => {
  const long = "Use " + "word ".repeat(44) + "here.";
  const out = analyze(long + "\n");
  const hits = byRule(out.diagnostics, "sentence-length");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].severity, ERROR);
  assert.equal(hits[0].line, 1);
  assert.ok(hits[0].column >= 1);
  assert.ok(hits[0].suggestion);
});

test("sentence between the descriptive limit and the error limit is a warning", () => {
  const text = "Use " + "word ".repeat(28) + "here.";
  const out = analyze(text + "\n");
  const hits = byRule(out.diagnostics, "sentence-length");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].severity, WARNING);
});

test("registered alternative term produces a term-consistency warning", () => {
  const out = analyze("Utilize the existing runner.\n");
  const hits = byRule(out.diagnostics, "term-consistency");
  assert.equal(hits.length, 1);
  assert.match(hits[0].message, /utilize/i);
  assert.match(hits[0].suggestion, /use/i);
});

test("listed ambiguous expressions produce warnings, not errors", () => {
  const out = analyze("Handle the failure as appropriate and follow best practice.\n");
  const hits = byRule(out.diagnostics, "ambiguous-expression");
  assert.equal(hits.length, 2);
  for (const hit of hits) assert.equal(hit.severity, WARNING);
});

test("possible passive procedural sentence produces a warning", () => {
  const out = analyze("The tests are executed by the runner before the merge.\n");
  const hits = byRule(out.diagnostics, "passive-voice");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].severity, WARNING);
});

test("compound instruction with and-then produces a warning", () => {
  const out = analyze("Run the checks and then commit the result.\n");
  assert.ok(byRule(out.diagnostics, "compound-instruction").length >= 1);
});

test("fenced code block content is protected from language checks", () => {
  const long = "Use " + "word ".repeat(60) + "inside a fenced block.";
  const out = analyze("Example:\n\n```js\nconst x = 1; // " + long + "\n```\n");
  assert.deepEqual(out.diagnostics, []);
});

test("unclosed fenced block produces a warning and protects the remainder", () => {
  const long = "Use " + "word ".repeat(60) + "in the fence.";
  const out = analyze("Example:\n\n```\n" + long + "\nand more prose that is protected\n");
  assert.deepEqual(rules(out.diagnostics), ["unclosed-fence"]);
});

test("inline code is protected", () => {
  const out = analyze("Set the flag with `--enable-all-the-things and much more text stays ignored`.\n");
  assert.deepEqual(rules(out.diagnostics).filter((r) => r === "sentence-length"), []);
});

test("markdown link target is protected, link text is checked", () => {
  const long = "word ".repeat(60);
  const out = analyze(`See [the guide](${long}https://example.com/a-b-c-d.html).\n`);
  assert.deepEqual(rules(out.diagnostics).filter((r) => r === "sentence-length"), []);
});

test("markdown table cell prose is checked", () => {
  const cell = "Use " + "word ".repeat(44) + "in this cell.";
  const out = analyze("| Column | Column |\n| --- | --- |\n| ok | " + cell + " |\n");
  const hits = byRule(out.diagnostics, "sentence-length");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].severity, ERROR);
});

test("YAML frontmatter description is checked without producing errors", () => {
  const desc = "word ".repeat(50);
  const out = analyze("---\nname: demo\ndescription: " + desc + "\n---\n\nBody.\n");
  const hits = byRule(out.diagnostics, "sentence-length");
  assert.ok(hits.length >= 1);
  for (const hit of hits) assert.equal(hit.severity, WARNING);
});

test("file path in code span and literal error message in fence are protected", () => {
  const out = analyze("Open `src/app/api/users/route.ts` and read the log line `ECONNREFUSED 127.0.0.1:5432 after 30 retries`.\n");
  assert.deepEqual(out.diagnostics, []);
});

test("empty document produces no diagnostics", () => {
  assert.deepEqual(analyze("").diagnostics, []);
  assert.deepEqual(analyze("\n\n").diagnostics, []);
});

test("headings and bullets are checked as prose units", () => {
  const long = "Use " + "word ".repeat(44) + "in this bullet.";
  const out = analyze("## Title\n\n- " + long + "\n");
  const hits = byRule(out.diagnostics, "sentence-length");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].line, 3);
});

test("terminology register: valid format, duplicates, and malformed JSON", () => {
  const valid = JSON.stringify([{ term: "host", pos: "noun", definition: "Agent platform.", permittedForms: ["hosts"], avoidTerms: [], category: "agent", reason: "core concept" }]);
  assert.deepEqual(checkRegister(valid), []);
  const duplicate = JSON.stringify([
    { term: "host", pos: "noun", definition: "Agent platform.", permittedForms: [], avoidTerms: [], category: "agent", reason: "core concept" },
    { term: "Host", pos: "noun", definition: "Agent platform.", permittedForms: [], avoidTerms: [], category: "agent", reason: "core concept" },
  ]);
  const dupHits = checkRegister(duplicate);
  assert.deepEqual(rules(dupHits), ["register-duplicate"]);
  const malformed = checkRegister("{not json");
  assert.deepEqual(rules(malformed), ["register-format"]);
  assert.equal(malformed[0].severity, ERROR);
});

test("exception registry: valid entry, bad file, unknown check, missing fields", () => {
  const valid = JSON.stringify([{ file: "README.md", check: "sentence-length", reason: "quote", scope: "line 3", reviewer: "maintainer", reviewCondition: "recheck on edit" }]);
  assert.deepEqual(checkExceptions(valid, { fileExists: () => true }), []);
  const badFile = JSON.stringify([{ file: "nope/missing.md", check: "sentence-length", reason: "r", scope: "s", reviewer: "m", reviewCondition: "c" }]);
  const fileHits = checkExceptions(badFile, { fileExists: () => false });
  assert.deepEqual(rules(fileHits), ["exception-file"]);
  assert.equal(fileHits[0].severity, ERROR);
  const badCheck = JSON.stringify([{ file: "README.md", check: "not-a-check", reason: "r", scope: "s", reviewer: "m", reviewCondition: "c" }]);
  assert.deepEqual(rules(checkExceptions(badCheck, { fileExists: () => true })), ["exception-check"]);
  const missing = JSON.stringify([{ file: "README.md", check: "sentence-length" }]);
  assert.deepEqual(rules(checkExceptions(missing, { fileExists: () => true })), ["exception-format"]);
});

test("known checks list contains every deterministic rule name", () => {
  for (const check of ["sentence-length", "ambiguous-expression", "passive-voice", "compound-instruction", "term-consistency", "unclear-reference", "unclosed-fence"]) {
    assert.ok(KNOWN_CHECKS.includes(check), check);
  }
});

test("possible unclear reference produces a warning", () => {
  const out = analyze("This must be resolved before the release.\n");
  const hits = byRule(out.diagnostics, "unclear-reference");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].severity, WARNING);
});

test("table pipes do not inflate the word count", () => {
  const cell = "Use " + "word ".repeat(40) + "end here.";
  const out = analyze("| data | " + cell + " |\n");
  const hits = byRule(out.diagnostics, "sentence-length");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].severity, WARNING);
});

test("table cells are checked as separate units", () => {
  const long = "Use " + "word ".repeat(44) + "in this cell.";
  const out = analyze("| short | " + long + " |\n| --- | --- |\n");
  const hits = byRule(out.diagnostics, "sentence-length");
  assert.equal(hits.length, 1);
});

test("abbreviation dot does not split a long sentence", () => {
  const text = Array.from({ length: 25 }, (_, i) => "w" + i).join(" ")
    + " e.g. " + Array.from({ length: 24 }, (_, i) => "X" + i).join(" ") + ".";
  const hits = byRule(analyze(text + "\n").diagnostics, "sentence-length");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].severity, ERROR);
});

test("normal sentence boundary after a period still splits", () => {
  const out = analyze("Run the checks. Then commit the result.\n");
  assert.deepEqual(out.diagnostics, []);
});

test("checker wiring: exemptions, per-check skip and unreadable file error", () => {
  const dir = mkdtempSync(join(tmpdir(), "axon-langcheck-"));
  try {
    mkdirSync(join(dir, "language"), { recursive: true });
    writeFileSync(join(dir, "language", "terminology.json"), JSON.stringify([
      { term: "use", pos: "verb", definition: "Employ something.", permittedForms: [], avoidTerms: ["utilize"], category: "general", reason: "plain verb" },
    ]));
    writeFileSync(join(dir, "language", "exceptions.json"), JSON.stringify([
      { file: "skip-all.md", check: "*", reason: "r", scope: "s", reviewer: "m", reviewCondition: "c" },
      { file: "skip-term.md", check: "term-consistency", reason: "r", scope: "s", reviewer: "m", reviewCondition: "c" },
    ]));
    const long = "Use " + "word ".repeat(50) + "end.";
    writeFileSync(join(dir, "skip-all.md"), long);
    writeFileSync(join(dir, "skip-term.md"), long + "\nUtilize the thing.\n");
    const errors = [];
    const warnings = [];
    runLanguageChecks(dir,
      (f) => relative(dir, f).split("\\").join("/"),
      () => [join(dir, "skip-all.md"), join(dir, "skip-term.md"), join(dir, "ghost.md")],
      (m) => errors.push(m), (m) => warnings.push(m));
    assert.equal(errors.filter((e) => e.includes("sentence-length")).length, 1, errors.join("; "));
    assert.ok(errors.some((e) => e.includes("ghost.md") && e.includes("cannot read")), errors.join("; "));
    assert.equal(warnings.length, warnings.filter((w) => !w.includes("term-consistency")).length);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
