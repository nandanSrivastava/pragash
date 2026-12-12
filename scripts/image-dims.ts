/**
 * Records width/height (after EXIF rotation) for every raster image in public/images,
 * so next/image can reserve space without layout shift.
 * Output: content/image-dims.json  →  { "/images/home/hero-1.jpg": [1600, 788], ... }
 */
import sharp from "sharp";
import { readdir, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";

const root = join(import.meta.dirname, "..", "public");
const out = join(import.meta.dirname, "..", "content", "image-dims.json");

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])),
  );
  return nested.flat();
}

const files = (await walk(join(root, "images"))).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
const dims: Record<string, [number, number]> = {};

for (const file of files) {
  const meta = await sharp(file).metadata();
  if (!meta.width || !meta.height) continue;
  const rotated = (meta.orientation ?? 1) >= 5;
  dims["/" + relative(root, file).split("\\").join("/")] = rotated
    ? [meta.height, meta.width]
    : [meta.width, meta.height];
}

await writeFile(out, JSON.stringify(dims, null, 1) + "\n");
console.log(`image-dims: ${Object.keys(dims).length} images → content/image-dims.json`);
