import type { MetadataRoute } from "next";
import { getPosts, gallery, editorial, assetUrl } from "@/lib/content";
import { absolute, seoPages } from "@/lib/seo";

/** Photos worth surfacing in image search for each page (absolute URLs). */
function pageImages(key: keyof typeof seoPages): string[] {
  const list: string[] = [seoPages[key].photo];
  if (key === "home") list.push(...editorial.programmes.items.map((p) => p.photo), ...editorial.field.photos.map((p) => p.src));
  if (key === "gallery") list.push(...gallery.albums.flatMap((a) => a.images.map((i) => assetUrl(i.src))));
  return [...new Set(list)].map((src) => absolute(src));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const latestPost = posts.map((p) => p.date).sort().at(-1);
  return [
    ...(Object.keys(seoPages) as (keyof typeof seoPages)[]).map((key) => ({
      url: absolute(seoPages[key].path),
      ...(key === "blog" && latestPost ? { lastModified: latestPost } : {}),
      changeFrequency: (key === "privacy" ? "yearly" : "monthly") as "yearly" | "monthly",
      priority: key === "home" ? 1 : key === "donate" || key === "volunteer" ? 0.9 : key === "privacy" ? 0.3 : 0.7,
      images: pageImages(key),
    })),
    ...posts.map((post) => ({
      url: absolute(`/blog/${post.slug}/`),
      lastModified: post.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
      images: [absolute(assetUrl(post.cover))],
    })),
  ];
}
