// news-image-20261204 — make.fun entry (Node 22, standard library only).
//
// The entry image is the 1024x1024 front page stored beside this file as
// entry.png. This program copies it to /output/entry.png and nothing else:
// no network, no clock, no randomness, no input besides that one file, so
// two runs write byte-identical output.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(HERE, "entry.png");
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const TARGET = join(OUT_DIR, "entry.png");

// Make sure the output folder exists (creating it is safe; the program
// never removes, moves, or re-permissions the folder itself, only writes
// the single file inside it).
mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(SOURCE, TARGET);

// ---- local gate preview: warn on stderr when the picture breaks a limit ----
// The sealed gate, not this program, decides validity; these warnings only
// make a bad picture visible during a local run. Limits come from the
// competition rules: a whole PNG or JPEG, at most 1 MiB, at most 1024x1024.

const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

function gateWarnings(): string[] {
  const found: string[] = [];
  const bytes = statSync(SOURCE).size;
  if (bytes > MAX_BYTES) {
    found.push(`picture cap: entry.png is ${bytes} bytes (max ${MAX_BYTES})`);
  }
  const head = readFileSync(SOURCE).subarray(0, 32);
  const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!head.subarray(0, 8).equals(pngSig)) {
    found.push("picture: entry.png is not a PNG (expected PNG signature)");
  } else {
    const width = head.readUInt32BE(16);
    const height = head.readUInt32BE(20);
    if (width > MAX_SIDE || height > MAX_SIDE) {
      found.push(`picture cap: entry.png is ${width}x${height} (max ${MAX_SIDE}x${MAX_SIDE})`);
    }
  }
  return found;
}

for (const line of gateWarnings()) console.error(line);
