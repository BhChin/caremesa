// Copy rule: no em dashes in site copy.
// Fails if U+2014 appears in any .ts, .tsx or .md file under app/, components/ or lib/ (site copy lives in all three).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const DIRS = ["app", "components", "lib"];
const EXT = /\.(tsx?|md)$/;
const EM_DASH = "—";

function* walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (EXT.test(name)) yield path;
  }
}

const hits = [];
for (const dir of DIRS) {
  for (const file of walk(join(ROOT, dir))) {
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((line, i) => {
        const col = line.indexOf(EM_DASH);
        if (col > -1) hits.push(`${relative(ROOT, file)}:${i + 1}:${col + 1}  ${line.trim()}`);
      });
  }
}

if (hits.length) {
  console.error(`lint-copy: ${hits.length} em dash${hits.length > 1 ? "es" : ""} found. Use a comma, colon, period or parentheses instead.\n`);
  console.error(hits.join("\n"));
  process.exit(1);
}
console.log("lint-copy: no em dashes in app/, components/ or lib/.");
