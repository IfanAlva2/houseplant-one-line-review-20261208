// Houseplant one-line review — entrypoint.
// The review lives in entry.txt (this repo). This program reads it, checks
// it against the competition gate (valid UTF-8, 1-199 characters, not only
// whitespace), and writes it unchanged to /output/entry.txt for the sealed
// scorer. The checks only read and report: they never edit the review.
// Note on decoding: readFileSync('utf8') silently replaces bad bytes with
// U+FFFD instead of failing, so decode strictly and reject a file that is
// not valid UTF-8.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(dir, 'entry.txt'));

let review: string;
try {
  review = new TextDecoder('utf-8', { fatal: true }).decode(raw);
} catch {
  console.error('main.ts: entry.txt is not valid UTF-8');
  process.exit(1);
}

const failures: string[] = [];
if (review.length < 1) failures.push('empty');
if (review.length > 199) failures.push(`too long: ${review.length} chars (max 199)`);
if (review.trim().length === 0) failures.push('only whitespace');
if (review.includes('\n') || review.includes('\r')) failures.push('must be a single line');
if (failures.length > 0) {
  console.error('main.ts: entry.txt failed the gate: ' + failures.join('; '));
  process.exit(1);
}

mkdirSync('/output', { recursive: true });
writeFileSync('/output/entry.txt', review, 'utf8');
console.log(`main.ts: wrote /output/entry.txt (${review.length} chars)`);
