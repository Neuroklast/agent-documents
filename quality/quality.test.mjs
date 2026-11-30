import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { assessChanges, parseNumstat, checkCommit } from './guard.mjs';
import { analyzeIncidents, parseIncidents } from './learning.mjs';

const policy = { allowedPaths: ['src/'], protectedPaths: ['src/check.mjs'], maxFiles: 2, maxChangedLines: 5, allowBinary: false };
const change = path => ({ path, added: 1, removed: 0, binary: false });
test('guard rejects protected paths even when allowed and rejects prefix lookalikes', () => {
  const result = assessChanges([change('src/check.mjs'), change('src-other/a')], policy);
  assert.deepEqual(result.violations.map(x => x.reason), ['protected-path', 'out-of-scope']);
});
test('guard checks both budgets and binary changes', () => {
  const result = assessChanges([{...change('src/a'), added: 8}, change('src/b'), {path:'src/c',added:null,removed:null,binary:true}], policy);
  assert.deepEqual(result.violations.map(x => x.reason), ['binary-change','file-budget','line-budget']);
  assert.equal(assessChanges([change('src/a')], policy).pass, true);
});
test('guard fails closed on malformed policy or diff', () => {
  assert.throws(() => assessChanges([], {...policy, maxFiles: -1}));
  assert.throws(() => parseNumstat('1\t2\tsrc/a'));
  assert.throws(() => parseNumstat('1\t2\t../a\0'));
  assert.throws(() => parseNumstat('1\t2\tsrc/a\0' + '1\t2\tsrc/a\0'));
  assert.throws(() => parseNumstat('-\t2\tsrc/a\0'));
});
test('real Git diff detects a rename out of allowed scope and exact commit ancestry', t => {
  const dir = mkdtempSync(join(tmpdir(), 'axon-guard-'));
  t.after(() => rmSync(dir, {recursive:true,force:true}));
  const git = (...args) => execFileSync('git', args, {cwd:dir,encoding:'utf8'}).trim();
  git('init','-q'); git('config','user.email','test@example.invalid'); git('config','user.name','AXON test');
  mkdirSync(join(dir,'src')); writeFileSync(join(dir,'src/a'),'hello\n');
  git('add','.'); git('commit','-qm','base'); const base = git('rev-parse','HEAD');
  renameSync(join(dir,'src/a'),join(dir,'a')); git('add','-A'); git('commit','-qm','move'); const head = git('rev-parse','HEAD');
  const result = checkCommit(dir,base,head,policy);
  assert.equal(result.pass,false); assert.equal(result.files,2); assert.ok(result.violations.some(x=>x.path==='a'));
  assert.throws(()=>checkCommit(dir,'HEAD',head,policy)); assert.throws(()=>checkCommit(dir,head,base,policy));
});
const incident = {id:'one',project:'alpha',date:'2026-11-30',failureClass:'regression',rootCause:'missing-boundary-test',evidence:'issue-1',regression:null};
test('learning deduplicates incidents and differentiates local and upstream review', () => {
  assert.equal(analyzeIncidents([incident,incident])[0].count,1);
  assert.equal(analyzeIncidents([incident,{...incident,id:'two'}])[0].recommendation,'review-local-rule');
  const result = analyzeIncidents([incident,{...incident,project:'beta',regression:'test-2'},{...incident,id:'three',rootCause:'wrong-owner'}]);
  assert.equal(result[0].recommendation,'review-upstream-rule'); assert.equal(result[0].missingRegression,1); assert.equal(result[1].count,1);
});
test('learning rejects conflicts, invalid dates and raw extra fields', () => {
  assert.throws(()=>analyzeIncidents([incident,{...incident,evidence:'issue-2'}]));
  assert.throws(()=>analyzeIncidents([{...incident,date:'2026-02-30'}]));
  assert.throws(()=>analyzeIncidents([{...incident,rawLog:'not allowed'}]));
  assert.deepEqual(parseIncidents(JSON.stringify(incident)+'\n\n'),[incident]);
});
