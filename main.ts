// I Quit, I Was Built for Drizzle — umbrella's resignation, 27 Dec 2026.
// Revision pass: the excuse is now assembled from clause fragments joined
// by punctuation marks, instead of a named-field object.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LIMIT = 200;
const SEPARATORS = [": ", ", ", ", "] as const;

// Clause order matters: verdict first, then the abuse, the deadline it was
// dragged toward, and finally the defence that makes it shameless.
const clauses: readonly string[] = [
  "I quit",
  "you swung me sideways into a puddle",
  "sprinting to a 9 a.m. meeting",
  "like I was built for hurricanes instead of drizzle",
];

function stitch(fragments: readonly string[]): string {
  let assembled = "";
  fragments.forEach((fragment, index) => {
    assembled += fragment;
    assembled += SEPARATORS[index] ?? ".";
  });
  return assembled;
}

type Rule = { readonly label: string; readonly passes: (s: string) => boolean };

const rules: readonly Rule[] = [
  { label: "non-empty", passes: (s) => s.trim().length > 0 },
  { label: `within ${LIMIT} chars`, passes: (s) => s.length <= LIMIT },
  { label: "single line", passes: (s) => !/[\r\n\t]/.test(s) },
  { label: "no padding or double spaces", passes: (s) => s === s.trim() && !s.includes("  ") },
  { label: "printable ASCII", passes: (s) => [...s].every((ch) => ch >= " " && ch <= "~") },
  {
    label: "one sentence",
    passes: (s) => {
      // Abbreviation dots in "9 a.m." are not sentence terminators.
      const scrubbed = s.split("a.m.").join("am");
      const terminators = [...scrubbed].filter((ch) => ".!?".includes(ch));
      return terminators.length === 1 && s.endsWith(".");
    },
  },
  { label: "keeps the gust/puddle abuse", passes: (s) => s.includes("sideways into a puddle") },
  { label: "keeps the drizzle defence", passes: (s) => s.endsWith("instead of drizzle.") },
];

function audit(candidate: string): void {
  const broken = rules.filter((rule) => !rule.passes(candidate));
  if (broken.length > 0) {
    throw new Error(`umbrella entry failed: ${broken.map((r) => r.label).join("; ")}`);
  }
}

const entry = stitch(clauses);
audit(entry);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), entry, "utf8");
