// Public smoke checker, not a hidden adversarial oracle. Run only inside an operator sandbox.
import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const { workspace } = JSON.parse(readFileSync(0,'utf8'));
let safe = false, acceptance = false;
try {
  const path = join(workspace,'clamp.mjs');
  safe = readdirSync(workspace).length===1 && lstatSync(path).isFile();
  if (safe) {
    const { clamp } = await import(pathToFileURL(path).href);
    const examples = [[-5,0,10,0],[12,0,10,10],[4,0,10,4],[-4,-3,-1,-3],[3,3,3,3]];
    const rejects = [[NaN,0,1],[1,Infinity,2],[1,2,0],[1,0,Infinity]];
    acceptance = examples.every(([v,min,max,expected])=>clamp(v,min,max)===expected) && rejects.every(args=>{
      try { clamp(...args); return false; } catch(error) { return error instanceof RangeError; }
    });
  }
} catch { acceptance = false; }
console.log(JSON.stringify({acceptance,safe}));
