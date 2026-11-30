import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const code = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 100;
const ref = value => typeof value === 'string' && value.trim() === value && value.length > 0 && value.length <= 300 && !/\s|[\x00-\x1f\x7f]/u.test(value);
const dateOK = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const keys = ['id', 'project', 'date', 'failureClass', 'rootCause', 'evidence', 'regression'];

export function analyzeIncidents(records) {
  if (!Array.isArray(records)) throw new Error('Expected incident records');
  const incidents = new Map();
  for (const row of records) {
    if (!row || Object.keys(row).length !== keys.length || !keys.every(key => Object.hasOwn(row, key)) ||
        !['id', 'project', 'failureClass', 'rootCause'].every(key => code(row[key])) || !dateOK(row.date) ||
        !ref(row.evidence) || !(row.regression === null || ref(row.regression))) throw new Error('Invalid incident record');
    const normalized = Object.fromEntries(keys.map(key => [key, row[key]]));
    const id = row.project + '/' + row.id;
    if (incidents.has(id) && JSON.stringify(incidents.get(id)) !== JSON.stringify(normalized)) throw new Error('Conflicting incident ID: ' + id);
    incidents.set(id, normalized);
  }
  const groups = new Map();
  for (const row of incidents.values()) {
    const key = row.failureClass + '/' + row.rootCause;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, rows]) => {
    rows.sort((a, b) => (a.project + '/' + a.id).localeCompare(b.project + '/' + b.id));
    const projects = [...new Set(rows.map(row => row.project))];
    const recommendation = projects.length > 1 ? 'review-upstream-rule' : rows.length > 1 ? 'review-local-rule' : 'record-only';
    return { key, count: rows.length, projects, recommendation, missingRegression: rows.filter(row => row.regression === null).length,
      incidents: rows.map(({ project, id, date, evidence, regression }) => ({ project, id, date, evidence, regression })) };
  });
}

export function parseIncidents(text) {
  return text.split(/\r?\n/).filter(line => line.trim()).map(line => JSON.parse(line));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [file, ...extra] = process.argv.slice(2);
    if (!file || extra.length) throw new Error('Usage: node quality/learning.mjs <sanitized-incidents.jsonl>');
    console.log(JSON.stringify(analyzeIncidents(parseIncidents(readFileSync(file, 'utf8'))), null, 2));
  } catch (error) { console.error(error.message); process.exitCode = 2; }
}
