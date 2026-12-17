'use strict';
// Reproducible line counter. Usage: node tools/count-loc.js
// Counts .ts and .js files under backend/src, backend/test and each client-ng*/{src,test}.
// Excludes node_modules, dist*, generated ngfactory output, and build config (webpack/tsconfig/package.json).
// "code" = non-blank lines that are not comment-only (// line comments and /* ... */ blocks).
// Inline HTML templates inside .ts files are counted as code (they are part of the component source).
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const SKIP = /^(node_modules|dist.*|\.git)$/;

function walk(dir, out) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(ts|js)$/.test(e.name) && !/\.d\.ts$/.test(e.name)) out.push(p);
  }
  return out;
}

function count(file) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  if (lines[lines.length - 1] === '') lines.pop();
  let code = 0, inBlock = false;
  for (const raw of lines) {
    let l = raw.trim();
    if (inBlock) { if (l.includes('*/')) { inBlock = false; l = l.slice(l.indexOf('*/') + 2).trim(); } else continue; }
    if (!l || l.startsWith('//')) continue;
    if (l.startsWith('/*')) { if (!l.includes('*/')) inBlock = true; continue; }
    code++;
  }
  return { physical: lines.length, code };
}

const groups = [];
groups.push({ name: 'backend', app: ['backend/src'], tests: ['backend/test'] });
for (const d of fs.readdirSync(root).filter((n) => /^client-ng\d+$/.test(n)).sort()) {
  groups.push({ name: d, app: [d + '/src'], tests: [d + '/test'] });
}

let totalCode = 0, totalPhys = 0;
const rows = [];
for (const g of groups) {
  for (const kind of ['app', 'tests']) {
    let phys = 0, code = 0, files = 0;
    for (const rel of g[kind]) {
      for (const f of walk(path.join(root, rel), [])) { const c = count(f); phys += c.physical; code += c.code; files++; }
    }
    rows.push({ group: g.name, kind: kind === 'app' ? 'application' : 'tests', files, physical: phys, code });
    totalPhys += phys; totalCode += code;
  }
}
console.log('group'.padEnd(14) + 'kind'.padEnd(13) + 'files'.padStart(6) + 'physical'.padStart(10) + 'code'.padStart(8));
for (const r of rows) console.log(r.group.padEnd(14) + r.kind.padEnd(13) + String(r.files).padStart(6) + String(r.physical).padStart(10) + String(r.code).padStart(8));
console.log('TOTAL'.padEnd(27) + String(totalPhys).padStart(10) + String(totalCode).padStart(8));
console.log('measured ' + new Date().toISOString());
if (process.argv.includes('--json')) fs.writeFileSync(path.join(root, 'docs', 'loc.json'), JSON.stringify({ rows, totalPhys, totalCode }, null, 2));
