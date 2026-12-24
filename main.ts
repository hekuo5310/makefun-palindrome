// Manacher, One Pass — longest palindromic substring per line.
//
// Characters are bytes here: case counts, spaces count, and the
// input is read as a raw Buffer so nothing is decoded or folded.
// Manacher's algorithm computes every palindrome radius in linear
// time by reusing the mirror radius inside the rightmost
// palindrome found so far, which is what saves the pathological
// case — a 5,000-byte line of one repeated character would make
// naive centre expansion quadratic, and that line is exactly the
// one a speed bounty is most likely to contain.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function longestPalindrome(line: Buffer): number {
  const n = line.length;
  if (n === 0) return 0;
  let best = 1;

  // Odd-length palindromes: odd[i] is the radius count of the
  // palindrome centred at i, so its length is 2*odd[i]-1.
  const odd = new Int32Array(n);
  let left = 0;
  let right = -1; // rightmost reach of any palindrome so far
  for (let i = 0; i < n; i++) {
    let radius = i > right ? 1 : Math.min(odd[left + right - i], right - i + 1);
    while (
      i - radius >= 0 && i + radius < n &&
      line[i - radius] === line[i + radius]
    ) {
      radius++;
    }
    odd[i] = radius;
    radius--;
    if (2 * radius + 1 > best) best = 2 * radius + 1;
    if (i + radius > right) {
      left = i - radius;
      right = i + radius;
    }
  }

  // Even-length palindromes: even[i] is the radius of the
  // palindrome centred between i-1 and i, length 2*even[i].
  const even = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let radius = i > right ? 0 : Math.min(even[left + right - i + 1], right - i + 1);
    while (
      i - radius - 1 >= 0 && i + radius < n &&
      line[i - radius - 1] === line[i + radius]
    ) {
      radius++;
    }
    even[i] = radius;
    radius--;
    if (2 * (radius + 1) > best) best = 2 * (radius + 1);
    if (i + radius > right) {
      left = i - radius - 1;
      right = i + radius;
    }
  }

  return best;
}

// One .in file in /input, answers in the same-named .out file in
// /output, one longest-palindrome length per input line. Lines are
// split on the raw newline byte so no byte is reinterpreted.
const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const inputName = readdirSync(inDir).find((f) => f.endsWith('.in'))!;
const data = readFileSync(join(inDir, inputName));
const lines: Buffer[] = [];
let start = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) {
    lines.push(data.subarray(start, i));
    start = i + 1;
  }
}
mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, inputName.slice(0, -3) + '.out'),
  lines.map((line) => String(longestPalindrome(line))).join('\n') +
    (lines.length ? '\n' : ''),
  'utf8',
);
