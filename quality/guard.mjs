import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const fail = message => { throw new Error(message); };
const sha = value => typeof value === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(value);
const pathOK = value => typeof value === 'string' && value.length > 0 &&
  !/[\\\x00-\x1f\x7f\ufffd]/u.test(value) &&
  value.replace(/\/$/, '').split('/').every(part => part && part !== '.' && part !== '..');
const matches = (path, rule) => rule.endsWith('/') ? path.startsWith(rule) : path === rule;
const integer = value => Number.isSafeInteger(value) && value >= 0;

export function validatePolicy(policy) {
  const keys = ['allowedPaths', 'protectedPaths', 'maxFiles', 'maxChangedLines', 'allowBinary'];
  if (!policy || Object.keys(policy).some(key => !keys.includes(key)) ||
      !['allowedPaths', 'protectedPaths'].every(key => Array.isArray(policy[key]) && policy[key].every(pathOK)) ||
      !integer(policy.maxFiles) || !integer(policy.maxChangedLines) || typeof policy.allowBinary !== 'boolean') {
    fail('Invalid change policy');
  }
  return policy;
}

export function parseNumstat(text) {
  if (text === '') return [];
  if (!text.endsWith('\0')) fail('Incomplete Git diff');
  const seen = new Set();
  return text.slice(0, -1).split('\0').map(row => {
    const match = /^(\d+|-)\t(\d+|-)\t(.+)$/su.exec(row);
    if (!match || !pathOK(match[3]) || match[3].endsWith('/') || seen.has(match[3])) fail('Invalid or duplicate Git path');
    seen.add(match[3]);
    const binary = match[1] === '-' && match[2] === '-';
    const added = binary ? null : Number(match[1]);
    const removed = binary ? null : Number(match[2]);
    if (!binary && (!integer(added) || !integer(removed))) fail('Invalid Git line counts');
    return { path: match[3], added, removed, binary };
  });
}

export function assessChanges(changes, policy) {
  validatePolicy(policy);
  const violations = [];
  let changedLines = 0;
  const seen = new Set();
  for (const change of changes) {
    if (!change || !pathOK(change.path) || change.path.endsWith('/') || seen.has(change.path) ||
        typeof change.binary !== 'boolean' || (change.binary ? change.added !== null || change.removed !== null :
          !integer(change.added) || !integer(change.removed))) fail('Invalid change record');
    seen.add(change.path);
    if (policy.protectedPaths.some(rule => matches(change.path, rule))) violations.push({ path: change.path, reason: 'protected-path' });
    if (!policy.allowedPaths.some(rule => matches(change.path, rule))) violations.push({ path: change.path, reason: 'out-of-scope' });
    if (change.binary && !policy.allowBinary) violations.push({ path: change.path, reason: 'binary-change' });
    if (!change.binary) changedLines += change.added + change.removed;
  }
  if (!integer(changedLines)) fail('Invalid total line count');
  if (changes.length > policy.maxFiles) violations.push({ reason: 'file-budget' });
  if (changedLines > policy.maxChangedLines) violations.push({ reason: 'line-budget' });
  return { pass: violations.length === 0, files: changes.length, changedLines, binaryFiles: changes.filter(x => x.binary).length, violations };
}

function git(repo, args) {
  const result = spawnSync('git', args, { cwd: repo, timeout: 15000, maxBuffer: 8 * 1024 * 1024, windowsHide: true,
    env: { ...process.env, GIT_NO_REPLACE_OBJECTS: '1', GIT_OPTIONAL_LOCKS: '0' } });
  if (result.error || result.status !== 0) fail('Git check failed: ' + args[0] + ' (' + (result.error?.code || result.status) + ')');
  return new TextDecoder('utf-8', { fatal: true }).decode(result.stdout);
}

export function checkCommit(repo, base, head, policy) {
  validatePolicy(policy);
  if (!sha(base) || !sha(head)) fail('Use exact full commit IDs');
  for (const id of [base, head]) {
    if (git(repo, ['rev-parse', '--verify', id + '^{commit}']).trim() !== id) fail('Not an exact commit ID');
  }
  git(repo, ['merge-base', '--is-ancestor', base, head]);
  const changes = parseNumstat(git(repo, ['diff', '--numstat', '-z', '--no-renames', '--no-ext-diff', '--no-textconv', base, head, '--']));
  return { base, head, ...assessChanges(changes, policy), changes };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [repo, base, head, policyPath, ...extra] = process.argv.slice(2);
    if (!repo || !base || !head || !policyPath || extra.length) fail('Usage: node quality/guard.mjs <repo> <base-sha> <head-sha> <trusted-policy.json>');
    const result = checkCommit(repo, base, head, JSON.parse(readFileSync(policyPath, 'utf8')));
    console.log(JSON.stringify(result, null, 2));
    if (!result.pass) process.exitCode = 1;
  } catch (error) { console.error(error.message); process.exitCode = 2; }
}
