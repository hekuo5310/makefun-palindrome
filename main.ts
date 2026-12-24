// Manacher, One Pass — longest palindromic substring per line.
// Radii are computed over the raw bytes (characters are bytes here,
// case and spaces count), reusing the mirror radius inside the
// current rightmost palindrome, so even a 5,000-byte line of one
// repeated character is linear instead of quadratic.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function longest(line: Buffer): number {
  const n = line.length;
  if (n === 0) return 0;
  let best = 1;
  // Odd radii: d1[i] = radius count of palindrome centred at i.
  const d1 = new Int32Array(n);
  let l = 0, r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && line[i - k] === line[i + k]) k++;
    d1[i] = k--;
    if (2 * k + 1 > best) best = 2 * k + 1;
    if (i + k > r) { l = i - k; r = i + k; }
  }
  // Even radii: d2[i] = radius of palindrome centred between i-1, i.
  const d2 = new Int32Array(n);
  l = 0; r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && line[i - k - 1] === line[i + k]) k++;
    d2[i] = k--;
    if (2 * (k + 1) > best) best = 2 * (k + 1);
    if (i + k > r) { l = i - k - 1; r = i + k; }
  }
  return best;
}

const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'))!;
const data = readFileSync(join(inDir, name));
const lines: Buffer[] = [];
let start = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) { lines.push(data.subarray(start, i)); start = i + 1; }
}
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, name.slice(0, -3) + '.out'),
  lines.map((line) => String(longest(line))).join('\n') +
  (lines.length ? '\n' : ''), 'utf8');
