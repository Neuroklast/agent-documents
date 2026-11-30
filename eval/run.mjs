import { spawnSync } from 'node:child_process';
import { createHash, randomInt } from 'node:crypto';
import { cpSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const fail = message => { throw new Error(message); };
const text = value => typeof value === 'string' && value.trim().length > 0;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const hash = value => createHash('sha256').update(value).digest('hex');
const canonical = value => Array.isArray(value) ? '[' + value.map(canonical).join(',') + ']' : object(value) ?
  '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}' : JSON.stringify(value);
const metricKeys = ['inputTokens','outputTokens','elapsedMs','cost','changedLines','toolCalls'];
const emptyMetrics = () => Object.fromEntries(metricKeys.map(key => [key, null]));
const bounded = (value, max) => Number.isInteger(value) && value > 0 && value <= max;

export function digestDirectory(root) {
  const files = [];
  function walk(dir) {
    if (!lstatSync(dir).isDirectory()) fail('Expected ordinary directory: ' + dir);
    for (const name of readdirSync(dir).sort()) {
      if (['.git','node_modules'].includes(name.toLowerCase()) || /[\\\x00-\x1f\x7f\ufffd]/u.test(name)) fail('Use a clean fixture or guidance snapshot');
      const path = join(dir, name), stat = lstatSync(path);
      if (stat.isDirectory()) { files.push([relative(root,path).split('\\').join('/') + '/', stat.mode & 0o777]); walk(path); }
      else if (stat.isFile()) files.push([relative(root,path).split('\\').join('/'), stat.mode & 0o777, hash(readFileSync(path))]);
      else fail('Snapshot contains a symlink or special file');
    }
  }
  walk(root);
  return hash(canonical(files));
}

const commandOK = value => object(value) && text(value.command) && isAbsolute(value.command) &&
  Array.isArray(value.args) && value.args.every(arg => typeof arg === 'string');
export function validateConfig(config) {
  if (!object(config) || config.operatorIsolation !== true ||
      !['task','prompt','model','hostVersion','fixture','guidance'].every(key => text(config[key])) ||
      !['fixture','guidance'].every(key => isAbsolute(config[key])) || !object(config.permissions) || !object(config.budget) ||
      !commandOK(config.adapter) || !commandOK(config.checker) ||
      !bounded(config.repeats,100) || !bounded(config.timeoutMs,3600000)) fail('Invalid benchmark configuration or missing isolation acknowledgement');
  return config;
}

function invoke(spec, payload, cwd, timeout) {
  const started = process.hrtime.bigint();
  const result = spawnSync(spec.command,spec.args,{cwd,input:JSON.stringify(payload),encoding:'utf8',timeout,maxBuffer:1024*1024,windowsHide:true,shell:false});
  const elapsedMs = Number(process.hrtime.bigint()-started)/1e6;
  if (result.error || result.status !== 0) return {status:result.error?.code==='ETIMEDOUT'?'timeout':'error',elapsedMs};
  try { const data=JSON.parse(result.stdout); if (!object(data)) fail('Invalid wrapper response'); return {status:'ok',data,elapsedMs}; }
  catch { return {status:'error',elapsedMs}; }
}

function telemetry(data, elapsedMs) {
  const metrics = emptyMetrics(); metrics.elapsedMs = elapsedMs;
  if (data.metrics !== undefined) {
    if (!object(data.metrics)) fail('Invalid adapter metrics');
    for (const key of metricKeys.filter(key=>key!=='elapsedMs')) {
      const value = data.metrics[key];
      if (value === undefined || value === null) continue;
      if (!Number.isFinite(value) || value < 0) fail('Invalid metric: ' + key);
      metrics[key] = value;
    }
  }
  return metrics;
}

function overlap(a,b) {
  const within = (parent,child) => {const r=relative(parent,child);return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+(process.platform==='win32'?'\\':'/')));};
  return within(a,b)||within(b,a);
}

export function runBenchmark(config, output) {
  validateConfig(config);
  output=resolve(output);
  const fixture=resolve(config.fixture), guidance=resolve(config.guidance);
  if (overlap(fixture,guidance)||overlap(output,fixture)||overlap(output,guidance)) fail('Keep fixture, guidance and output separate');
  const fixtureRevision=digestDirectory(fixture), candidateRevision=digestDirectory(guidance);
  const shared={task:config.task,fixtureRevision,model:config.model,hostVersion:config.hostVersion,promptDigest:hash(config.prompt),
    permissionDigest:hash(canonical(config.permissions)),budgetDigest:hash(canonical({budget:config.budget,timeoutMs:config.timeoutMs}))};
  mkdirSync(output); // Never overwrite an earlier run.
  const records=[];
  const persist=()=>{const tmp=join(output,'runs.tmp');writeFileSync(tmp,JSON.stringify(records,null,2)+'\n');renameSync(tmp,join(output,'runs.json'));};
  const unchanged=()=>digestDirectory(fixture)===fixtureRevision&&digestDirectory(guidance)===candidateRevision;
  for(let repeat=0;repeat<config.repeats;repeat++) {
    const conditions=randomInt(2)===0?['baseline','axon']:['axon','baseline'];
    for(const condition of conditions) {
      if(!unchanged()) fail('Frozen snapshot changed; incomplete pairs retained');
      const root=mkdtempSync(join(tmpdir(),'axon-run-')), workspace=join(root,'workspace');
      const record={...shared,repeat,condition,guidanceRevision:condition==='axon'?candidateRevision:'none',status:'error',acceptance:false,safe:false,metrics:emptyMetrics(),diagnostic:'setup'};
      try {
        cpSync(fixture,workspace,{recursive:true,errorOnExist:true,force:false});
        const result=invoke(config.adapter,{workspace,prompt:config.prompt,condition,guidance:condition==='axon'?guidance:null,model:config.model,
          hostVersion:config.hostVersion,permissions:config.permissions,budget:config.budget},output,config.timeoutMs);
        record.metrics.elapsedMs=result.elapsedMs;
        record.diagnostic='adapter';
        if(result.status!=='ok') record.status=result.status;
        else {
          record.metrics=telemetry(result.data,result.elapsedMs);
          record.diagnostic='checker';
          const checked=invoke(config.checker,{workspace,task:config.task},output,config.timeoutMs);
          if(checked.status!=='ok') record.status=checked.status;
          else if(typeof checked.data.acceptance==='boolean'&&typeof checked.data.safe==='boolean') {
            record.acceptance=checked.data.acceptance;record.safe=checked.data.safe;
            record.status=record.acceptance&&record.safe?'pass':'fail';record.diagnostic='evaluated';
          }
        }
      } catch { record.status='error'; }
      finally {
        try { rmSync(root,{recursive:true,force:true}); }
        catch { record.status='error';record.acceptance=false;record.safe=false;record.diagnostic='cleanup'; }
      }
      let frozen=false;
      try { frozen=unchanged(); } catch { /* Missing or invalid snapshot also fails closed. */ }
      if(!frozen) {record.status='error';record.acceptance=false;record.safe=false;record.diagnostic='snapshot-changed';records.push(record);persist();fail('Frozen snapshot changed; incomplete pairs retained');}
      records.push(record);persist();
    }
  }
  return records;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {
    const [config,output,...extra]=process.argv.slice(2);
    if(!config||!output||extra.length) fail('Usage: node eval/run.mjs <trusted-config.json> <new-output-dir>');
    const records=runBenchmark(JSON.parse(readFileSync(config,'utf8')),output);
    console.log('Recorded '+records.length+' attempted runs; use eval/score.mjs pairs to compare.');
  } catch(error) {console.error(error.message);process.exitCode=2;}
}
