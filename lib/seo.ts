import type { Metadata } from "next";
import seo from "@/content/seo.json";
import site from "@/content/site.json";

export type PageKey = keyof typeof seo.pages;

/** Absolute site origin without a trailing slash, e.g. https://pragashfoundation.org */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? site.url).replace(/\/+$/, "");
export const absolute = (path: string) => new URL(path, siteUrl + "/").toString();

export const ORG_ID = `${siteUrl}/#organization`;
export const WEBSITE_ID = `${siteUrl}/#website`;

const OG_SIZE = { width: 1200, height: 630 };

type Input = { title: string; description: string; path: string; image: string; imageAlt?: string; type?: "website" | "article"; publishedTime?: string };

/**
 * Full metadata for one page. Next replaces (not merges) a parent's openGraph/twitter
 * objects, so every field is set here rather than relying on the root layout.
 */
/** Search results show about 160 characters; cut longer text at a word boundary. */
export function clip(text: string, max = 158) {
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, "").replace(/[,;:.\s]+$/, "") + "…";
}

export function buildMetadata({ title, description: raw, path, image, imageAlt, type = "website", publishedTime }: Input): Metadata {
  const description = clip(raw);
  const images = [{ url: image, ...OG_SIZE, alt: imageAlt ?? title }];
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: site.name,
      locale: "en_IN",
      title,
      description,
      images,
      ...(publishedTime ? { publishedTime, authors: [site.name] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** Metadata for a page listed in content/seo.json. */
export function pageMetadata(key: PageKey): Metadata {
  const p = seo.pages[key];
  return buildMetadata({ title: p.title, description: p.description, path: p.path, image: `/og/${key}.jpg` });
}

export const seoPages = seo.pages;
export const siteTitle = seo.siteTitle;

/** schema.org BreadcrumbList for Home → … → this page. */
export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}
