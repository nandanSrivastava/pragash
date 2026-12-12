/**
 * Builds 1200x630 social share images (Open Graph / Twitter) from the site's own photos.
 * Pages: content/seo.json → public/og/<key>.jpg. Posts: their cover → public/og/post-<slug>.jpg.
 * Run with `bun run og` after changing a photo in seo.json or adding a post.
 */
import sharp from "sharp";
import { mkdir, readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import seo from "../content/seo.json";

const root = join(import.meta.dirname, "..");
const outDir = join(root, "public", "og");
await mkdir(outDir, { recursive: true });

const jobs: { key: string; src: string }[] = Object.entries(seo.pages).map(([key, p]) => ({ key, src: p.photo }));

const postsDir = join(root, "content", "posts");
for (const file of (await readdir(postsDir)).filter((f) => f.endsWith(".md"))) {
  const cover = (await readFile(join(postsDir, file), "utf8")).match(/^cover:\s*"?([^"\n]+)"?$/m)?.[1];
  if (cover) jobs.push({ key: `post-${file.replace(/\.md$/, "")}`, src: cover });
}

for (const { key, src } of jobs) {
  const input = join(root, "public", src.replace(/^\//, ""));
  await sharp(input)
    .rotate()
    .resize(1200, 630, { fit: "cover", position: sharp.strategy.attention })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(outDir, `${key}.jpg`));
  console.log(`og/${key}.jpg  ←  ${src}`);
}
