import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// One test per run: read the only file in the input dir, write the CSV table
// to the matching .out file in the output dir.
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

// Column registry: full dotted name -> first-seen index. A null-prototype
// object so keys like __proto__ and constructor are ordinary columns, and a
// dotted key ("a.b") shares its column with the nested path a.b.
const colIndex = Object.create(null);
const colNames = [];

function quote(s) {
  if (
    s.indexOf(',') < 0 &&
    s.indexOf('"') < 0 &&
    s.indexOf('\n') < 0 &&
    s.indexOf('\r') < 0
  ) {
    return s;
  }
  return '"' + s.replaceAll('"', '""') + '"';
}

// One pass over the rows: collect columns and, per row, flat [idx, cell, ...]
// pairs with cells already converted and CSV-quoted. Nested plain objects
// recurse (an empty one adds nothing); arrays stay compact JSON; null is an
// empty cell that still names its column.
const rowPairs = new Array(rows.length);

function walk(obj, prefix, pairs) {
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const full = prefix === '' ? k : prefix + '.' + k;
    const v = obj[k];
    const t = typeof v;
    if (t === 'object' && v !== null && !Array.isArray(v)) {
      walk(v, full, pairs);
      continue;
    }
    let idx = colIndex[full];
    if (idx === undefined) {
      idx = colNames.length;
      colIndex[full] = idx;
      colNames.push(full);
    }
    if (t === 'string') pairs.push(idx, quote(v));
    else if (v === null) pairs.push(idx, '');
    else if (t === 'object') pairs.push(idx, quote(JSON.stringify(v)));
    else pairs.push(idx, String(v)); // number/boolean: as JSON.stringify
  }
}

for (let r = 0; r < rows.length; r++) {
  const pairs = [];
  walk(rows[r], '', pairs);
  rowPairs[r] = pairs;
}

// Default string order (UTF-16 code units); map first-seen indices to
// sorted positions, then assemble each row in header order.
const sorted = colNames.sort();
const ncols = sorted.length;
const perm = new Array(ncols);
for (let i = 0; i < ncols; i++) perm[colIndex[sorted[i]]] = i;

const parts = new Array(rows.length + 1);
const header = new Array(ncols);
for (let i = 0; i < ncols; i++) header[i] = quote(sorted[i]);
parts[0] = header.join(',');

const cells = new Array(ncols);
for (let r = 0; r < rows.length; r++) {
  cells.fill('');
  const pairs = rowPairs[r];
  for (let i = 0; i < pairs.length; i += 2) {
    cells[perm[pairs[i]]] = pairs[i + 1];
  }
  parts[r + 1] = cells.join(',');
}

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', parts.join('\n') + '\n');
