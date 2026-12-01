// One Word Monday — "Snoozebound".
//
// The word is the whole entry: one word, and nothing else, written
// to the file the grader reads. Monday morning is a negotiation
// with the snooze button — alarm, nine minutes, alarm again —
// and Snoozebound names being tied to that loop. It beat the
// shortlist (Hamsterday, Mourn, Reweek, Grindstone) because it is
// a feeling first and a joke second, and because it deliberately
// turns away from the earlier entries: v1 billed the weekend after
// the fact, v2 chased the dawn, this one stays in bed, where
// Monday actually starts.
//
// This program's only job is to put that word, byte for byte, in
// $MAKEFUN_OUTPUT_DIR/entry.txt — and to refuse loudly if the word
// ever stops being a valid one-word entry, because a silent bad
// file scores Valid 0 and is never judged.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WORD = "Snoozebound";
const MIN_LENGTH = 1;
const MAX_LENGTH = 16;
const OUTPUT_FILE = "entry.txt";

// Every whitespace code point the gate rejects, checked by hand so
// the rule does not depend on a regex engine's idea of \s.
const WHITESPACE_CODES = new Set([
  0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0x20, 0x85, 0xa0, 0x1680, 0x2000, 0x2001,
  0x2002, 0x2003, 0x2004, 0x2005, 0x2006, 0x2007, 0x2008, 0x2009, 0x200a,
  0x2028, 0x2029, 0x202f, 0x205f, 0x3000, 0xfeff,
]);

function fail(message: string): never {
  throw new Error(`one-word-monday: ${message}`);
}

function checkWord(word: string): string {
  const letters = Array.from(word);
  if (letters.length < MIN_LENGTH || letters.length > MAX_LENGTH) {
    fail(
      `entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${letters.length}`,
    );
  }
  // One whitespace character anywhere disqualifies the whole word,
  // so scan every letter instead of trusting a single test.
  for (const letter of letters) {
    const code = letter.codePointAt(0);
    if (code !== undefined && WHITESPACE_CODES.has(code)) {
      fail(`entry must be a single word, got ${JSON.stringify(word)}`);
    }
  }
  return word;
}

function resolveOutputDir(): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir !== undefined && envDir.trim() !== "") {
    return envDir;
  }
  // No directory handed over: fall back to an "output" folder next
  // to this file, derived from import.meta.url so the working
  // directory the grader chooses never matters.
  const here = dirname(fileURLToPath(import.meta.url));
  return resolve(here, "output");
}

function writeEntry(word: string, dir: string): string {
  mkdirSync(dir, { recursive: true });
  const target = join(dir, OUTPUT_FILE);
  writeFileSync(target, word, "utf8");
  return target;
}

function verifyEntry(target: string, expected: string): void {
  const written = readFileSync(target, "utf8");
  if (written !== expected) {
    fail(
      `entry.txt holds ${JSON.stringify(written)}, expected ${JSON.stringify(expected)}`,
    );
  }
}

function run(): void {
  const word = checkWord(WORD);
  const dir = resolveOutputDir();
  const target = writeEntry(word, dir);
  verifyEntry(target, word);
  console.log(
    `wrote ${JSON.stringify(word)} (${Array.from(word).length} chars) to ${target}`,
  );
}

run();
