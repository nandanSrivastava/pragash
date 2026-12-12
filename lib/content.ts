import "server-only";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import site from "@/content/site.json";
import home from "@/content/home.json";
import about from "@/content/about.json";
import donate from "@/content/donate.json";
import contact from "@/content/contact.json";
import volunteer from "@/content/volunteer.json";
import faq from "@/content/faq.json";
import events from "@/content/events.json";
import gallery from "@/content/gallery.json";
import editorial from "@/content/editorial.json";
import dims from "@/content/image-dims.json";
import { renderMarkdown } from "./markdown";

export { site, home, about, donate, contact, volunteer, faq, events, gallery, editorial };

const CONTENT = join(process.cwd(), "content");

/** Public URL for an asset path stored in content/ ("images/x.jpg" → "/images/x.jpg"). */
export function assetUrl(path: string) {
  return path.startsWith("/") ? path : `/${path}`;
}

/** Intrinsic size of an image in public/, from content/image-dims.json. */
export function imageSize(src: string): { width: number; height: number } {
  const d = (dims as Record<string, number[]>)[assetUrl(src)];
  if (!d) throw new Error(`No dimensions recorded for ${src}. Run \`bun run images\`.`);
  return { width: d[0], height: d[1] };
}

/* ---------- Markdown files with simple `key: value` frontmatter ---------- */

type Frontmatter = Record<string, string>;

function parseFile(raw: string): { data: Frontmatter; body: string } {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data: Frontmatter = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i < 1) continue;
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).trim();
    if (value.startsWith('"')) value = JSON.parse(value);
    data[key] = value;
  }
  return { data, body: m[2].trim() };
}

export type Post = {
  slug: string;
  title: string;
  date: string;
  category: string;
  cover: string;
  excerpt: string;
  html: string;
};

export function getPosts(): Post[] {
  const dir = join(CONTENT, "posts");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data, body } = parseFile(readFileSync(join(dir, f), "utf8"));
      return {
        slug: f.replace(/\.md$/, ""),
        title: data.title,
        date: data.date,
        category: data.category,
        cover: assetUrl(data.cover),
        excerpt: data.excerpt,
        html: renderMarkdown(body),
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string) {
  return getPosts().find((p) => p.slug === slug);
}

export function getPage(name: string) {
  const { data, body } = parseFile(readFileSync(join(CONTENT, "pages", `${name}.md`), "utf8"));
  return { title: data.title, html: renderMarkdown(body) };
}

export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export { siteUrl } from "./seo";
