// Entry for make.fun competition u-rainaaprilia-one-pan-one-perfect-omelette-dcc35a93.
// Reads entry.txt, enforces the competition gate (UTF-8 text, 1 to 1000 chars,
// not only white space), writes it byte-identical to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt), reads the output back and exits non-zero unless
// the bytes match. Node 22, standard library only, deterministic.
//
// v2: refuses to overwrite the source entry.txt if the output path resolves to
// the same file, and verifies the output parent directory exists (creating it
// if missing) before writing.
// v3: gate validation is a dedicated fail-fast pre-flight step that runs before
// any output path is resolved or any directory is created, and reports every
// gate violation at once instead of stopping at the first one.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 1000;

const here = dirname(fileURLToPath(import.meta.url));
const entryPath = join(here, "entry.txt");
const input = readFileSync(entryPath);

// Fail-fast gate pre-flight: validate the entry BEFORE any output handling.
// Collects every violation so one run reports the whole problem, not just
// the first failure.
function validateGate(text) {
  const violations = [];
  if (text.length < 1 || text.length > MAX_CHARS) {
    violations.push(`must be 1 to ${MAX_CHARS} characters, got ${text.length}`);
  }
  if (text.trim().length === 0) {
    violations.push("must not be only white space");
  }
  return violations;
}

let text;
try {
  text = new TextDecoder("utf-8", { fatal: true }).decode(input);
} catch {
  console.error("gate failed: entry.txt is not valid UTF-8");
  process.exit(1);
}

const violations = validateGate(text);
if (violations.length > 0) {
  console.error(`gate failed: entry.txt ${violations.join("; ")}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output/entry.txt";
const outPath = resolve(outDir.endsWith("entry.txt") ? outDir : join(outDir, "entry.txt"));

// Never clobber the source file: refuse if the output resolves to entry.txt.
if (resolve(outPath) === resolve(entryPath)) {
  console.error("output path must not be the source entry.txt");
  process.exit(1);
}

// Verify the output parent directory exists, creating it if missing.
const outParent = dirname(outPath);
if (!existsSync(outParent)) {
  mkdirSync(outParent, { recursive: true });
  console.log(`created output directory ${outParent}`);
}

writeFileSync(outPath, input);

const back = readFileSync(outPath);
if (!back.equals(input)) {
  console.error("output bytes do not match entry.txt");
  process.exit(1);
}
console.log(`wrote ${input.length} bytes to ${outPath}`);
