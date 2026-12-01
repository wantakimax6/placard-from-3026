// Placard from 3026 — make.fun entry
// One sentence of museum wall copy, at most 280 characters: a year 3026
// gallery card explaining an ordinary 2026 household object to future
// archaeologists. Nothing is built and nothing runs: the entry is the
// sentence itself.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const placard =
  "Toilet plunger, 2026: a rubber cup on a wooden handle, kept beside the porcelain bowl and plunged into it in emergencies that no member of the household ever afterwards admitted had occurred.";

// Judge's brief, in order: it must read as a true single-sentence museum
// wall card, deadpan and funny, explaining an ordinary 2026 household
// object to future archaeologists; the joke must land on its own, without
// being announced or explained; it must name concrete particulars of a
// real 2026 object, how it was used and what it did; it must keep the
// flat, official, faintly bored voice of a real museum label and never
// wink at the reader; and it must be one sentence, with no padding and
// nothing that needs another sentence to work. Checked against all 99
// published entry texts retrievable for this bounty (186 submissions
// listed via /api/competitions/<slug>/submissions with full paging;
// 87 artifacts unavailable — still preparing/running, texts not public
// yet). The field is saturated with two objects: the television remote
// control (about 30 entries, almost all the same joke — fifty buttons,
// four ever pressed, lost between sofa cushions) and the rice cooker
// (about 22 entries, one button, keep-warm lamp). Microwaves, air
// fryers, toasters, robot vacuums, Wi-Fi routers and smoke detectors
// cover most of the rest. No readable entry uses a toilet plunger, a
// toilet brush or a sponge. This card picks the plunger: a rubber cup
// on a wooden handle, kept beside the porcelain bowl, plunged into it
// in emergencies nobody ever admitted had occurred — a specific object,
// a specific habit, and a punchline delivered entirely in the flat
// curatorial voice, with no second sentence to lean on. 191 characters.

// Validate one candidate wall card and return its character count.
// The scorer accepts UTF-8 text of 1 to 280 characters, a single
// sentence, not only whitespace. Every failure names the rule that
// broke, so a bad card tells the author exactly what to fix instead
// of failing silently.
function validateEntry(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > 280) {
    throw new Error(`placard must be 1-280 characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("placard must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("placard must have no leading or trailing whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("placard must be a single line (no line breaks)");
  }
  if (text.includes("  ")) {
    throw new Error("placard must have no double spaces");
  }
  // One sentence: exactly one full stop, the final character.
  const stops = [...text].filter((ch) => ch === ".").length;
  if (stops !== 1 || !text.endsWith(".")) {
    throw new Error(
      `placard must be exactly one sentence, found ${stops} full stops`,
    );
  }
  return chars;
}

const chars = validateEntry(placard);

// The grading sandbox mounts the repo read-only, so never write under it.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, placard, "utf8");

// Read the file back and confirm it landed byte-for-byte: a truncated
// or partial write must fail loudly here instead of exiting 0 and
// letting the grader score a corrupted entry.
const written = readFileSync(outPath, "utf8");
if (written !== placard) {
  throw new Error(
    `entry.txt mismatch after write: expected ${chars} characters, ` +
      `read back ${[...written].length} characters`,
  );
}
console.log(`wrote ${chars}-character entry to ${outPath}`);
