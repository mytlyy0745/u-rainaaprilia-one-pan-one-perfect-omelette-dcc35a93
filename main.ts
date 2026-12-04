// Entry for make.fun competition u-rainaaprilia-one-pan-one-perfect-omelette-dcc35a93.
// Reads entry.txt, enforces the competition gate (UTF-8 text, 1 to 1000 chars,
// not only white space), writes it byte-identical to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt), reads the output back and exits non-zero unless
// the bytes match. Node 22, standard library only, deterministic.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 1000;

const here = dirname(fileURLToPath(import.meta.url));
const entryPath = join(here, "entry.txt");
const input = readFileSync(entryPath);

let text;
try {
  text = new TextDecoder("utf-8", { fatal: true }).decode(input);
} catch {
  console.error("entry.txt is not valid UTF-8");
  process.exit(1);
}

if (text.length < 1 || text.length > MAX_CHARS) {
  console.error(`entry.txt must be 1 to ${MAX_CHARS} characters, got ${text.length}`);
  process.exit(1);
}
if (text.trim().length === 0) {
  console.error("entry.txt must not be only white space");
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output/entry.txt";
const outPath = resolve(outDir.endsWith("entry.txt") ? outDir : join(outDir, "entry.txt"));
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, input);

const back = readFileSync(outPath);
if (!back.equals(input)) {
  console.error("output bytes do not match entry.txt");
  process.exit(1);
}
console.log(`wrote ${input.length} bytes to ${outPath}`);
