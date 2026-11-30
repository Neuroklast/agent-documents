import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runBenchmark,validateConfig,digestDirectory } from './run.mjs';

function setup(t) {
  const root=mkdtempSync(join(tmpdir(),'axon-bench-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
  const fixture=fileURLToPath(new URL('./pilot/fixture',import.meta.url)),guidance=join(root,'guidance');mkdirSync(guidance);writeFileSync(join(guidance,'AGENTS.md'),'test only');
  const adapter=join(root,'adapter.mjs');
  writeFileSync(adapter,"import {readFileSync,writeFileSync} from 'node:fs';import {join} from 'node:path';const p=JSON.parse(readFileSync(0,'utf8'));if(p.condition==='axon')writeFileSync(join(p.workspace,'clamp.mjs'),'export function clamp(v,a,b){if(![v,a,b].every(Number.isFinite)||a>b)throw new RangeError();return Math.max(a,Math.min(v,b))}');console.log(JSON.stringify({metrics:{toolCalls:1}}));");
  const config={operatorIsolation:true,task:'clamp',prompt:'Fix clamp',model:'synthetic-test-double',hostVersion:'test',fixture,guidance,permissions:{network:false},budget:{steps:1},repeats:1,timeoutMs:5000,
    adapter:{command:process.execPath,args:[adapter]},checker:{command:process.execPath,args:[fileURLToPath(new URL('./pilot/check.mjs',import.meta.url))]}};
  return {root,config,adapter};
}
test('synthetic runner smoke uses fresh fixture per arm and persists evaluated outcomes',t=>{
  const {root,config}=setup(t);const out=join(root,'out');const before=digestDirectory(config.fixture);
  const records=runBenchmark(config,out);assert.equal(records.length,2);
  assert.equal(records.find(x=>x.condition==='baseline').status,'fail');assert.equal(records.find(x=>x.condition==='axon').status,'pass');
  assert.ok(records.every(x=>x.metrics.inputTokens===null&&x.metrics.toolCalls===1&&x.metrics.elapsedMs>=0));
  assert.deepEqual(JSON.parse(readFileSync(join(out,'runs.json'),'utf8')),records);
  assert.equal(digestDirectory(config.fixture),before);assert.throws(()=>runBenchmark(config,out));
});
test('adapter failures and malformed checker responses remain failed attempts',t=>{
  const {root,config,adapter}=setup(t);
  writeFileSync(adapter,'process.exit(3)');const failed=runBenchmark(config,join(root,'failed'));
  assert.ok(failed.every(x=>x.status==='error'&&!x.acceptance&&!x.safe));
  writeFileSync(adapter,'console.log(JSON.stringify({}))');
  config.checker={command:process.execPath,args:[adapter]};const invalid=runBenchmark(config,join(root,'invalid'));
  assert.ok(invalid.every(x=>x.status==='error'&&x.diagnostic==='checker'));
});
test('runner rejects missing operator isolation and overlapping inputs',t=>{
  const {config}=setup(t);assert.throws(()=>validateConfig({...config,operatorIsolation:false}));
  assert.throws(()=>runBenchmark(config,join(config.guidance,'out')));
});
test('timeouts are retained and frozen source mutation aborts with evidence',t=>{
  const {root,config,adapter}=setup(t);
  writeFileSync(adapter,'setTimeout(()=>console.log(JSON.stringify({})),2000)');
  const timed=runBenchmark({...config,timeoutMs:100},join(root,'timed'));
  assert.ok(timed.every(x=>x.status==='timeout'&&x.diagnostic==='adapter'));
  writeFileSync(adapter,"import {readFileSync,writeFileSync} from 'node:fs';import {join} from 'node:path';const p=JSON.parse(readFileSync(0,'utf8'));if(p.guidance)writeFileSync(join(p.guidance,'AGENTS.md'),'changed');console.log(JSON.stringify({}));");
  const out=join(root,'mutated');assert.throws(()=>runBenchmark(config,out),/Frozen snapshot changed/);
  const records=JSON.parse(readFileSync(join(out,'runs.json'),'utf8'));
  assert.ok(records.some(x=>x.diagnostic==='snapshot-changed'&&x.status==='error'));
});
