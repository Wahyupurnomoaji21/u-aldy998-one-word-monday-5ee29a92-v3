// One Word Monday — Snoozebound.
//
// Monday is not a day you wake up to. It is a day you negotiate
// with, one snooze button at a time: the alarm goes off, your hand
// finds the button before your eyes open, and nine minutes later
// the whole ritual repeats. Snoozebound names that exact state —
// tied to the snooze button, booked for another round of it — and
// it lands without any explanation, because everyone who has ever
// had a Monday has lived it.
//
// Why this word, and not the others on the shortlist: Hamsterday
// is a joke about the wheel but says nothing about the morning;
// Mourn is honest but flat, a label with no wit in it; Reweek is
// clever on paper and cold in the ear; Grindstone is a proverb,
// not a feeling. Snoozebound is the only one that is a feeling
// first and a joke second: the dread is in the snooze, the comedy
// is in being bound to it. It also turns its back on the two
// earlier entries on purpose — v1 billed the weekend after the
// fact and v2 chased the dawn — while this one stays in bed,
// where Monday actually starts.
//
// The program writes exactly that one word, and nothing else, to
// the entry file the grader reads.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY = "Snoozebound";

// The gate, in code, before a byte is written: one word, 1-16
// characters, no whitespace of any kind. The check is loud on
// purpose — a file that fails the gate scores Valid 0 and is never
// judged, so a silent bad write would be worse than a crash.
function entryWord(): string {
  const chars = [...ENTRY];
  if (chars.length < 1 || chars.length > 16) {
    throw new Error(
      `one-word-monday: entry must be 1-16 characters, got ${chars.length}`,
    );
  }
  if (/\s/.test(ENTRY)) {
    throw new Error(
      `one-word-monday: entry must be a single word, got ${JSON.stringify(ENTRY)}`,
    );
  }
  return ENTRY;
}

// Paths come from this file's own location and the output directory
// the grader hands over — never from the working directory, which
// the grader chooses freely.
function outputDir(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const given = process.env.MAKEFUN_OUTPUT_DIR;
  return given !== undefined && given !== ""
    ? given
    : resolve(here, "output");
}

function main(): void {
  const word = entryWord();
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = resolve(dir, "entry.txt");
  writeFileSync(target, word, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== word) {
    throw new Error(
      `one-word-monday: entry.txt holds ${JSON.stringify(back)}, expected ${JSON.stringify(word)}`,
    );
  }
  console.log(
    `entry ${JSON.stringify(word)} (${[...word].length} chars) -> ${target}`,
  );
}

main();
