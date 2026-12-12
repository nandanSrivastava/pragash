/**
 * Fails if anything unwanted from the old WordPress site has crept into content/:
 * scripts or embeds, the injected loader, spam topics, lorem ipsum, or theme-demo leftovers.
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const dir = join(import.meta.dirname, "..", "content");
const banned = [
  /<script/i, /<iframe/i, /javascript:/i, /on[a-z]+\s*=\s*["']/i,
  /searchrank/i, /aHR0cHM6/, /casino|vavada|pokerdom|estanozol|betting/i,
  /lorem|ipsum|sociosqu|nonummy|senectus/i, /bosathemes|bosa-charity/i,
];

let failed = 0;
for (const f of await readdir(dir, { recursive: true })) {
  if (!/\.(json|md)$/.test(f) || f === "image-dims.json" || f === "legacy-urls.json") continue;
  const text = await readFile(join(dir, f), "utf8");
  for (const re of banned) {
    const m = text.match(re);
    if (m) {
      failed++;
      console.error(`✗ content/${f}: matches ${re} near "${text.slice(Math.max(0, m.index! - 30), m.index! + 30)}"`);
    }
  }
}
if (failed) process.exit(1);
console.log("check-content: clean");
