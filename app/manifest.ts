import type { MetadataRoute } from "next";
import { site } from "@/lib/content";
import { seoPages } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "Pragash",
    description: seoPages.home.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    lang: "en-IN",
    background_color: "#ffffff",
    theme_color: "#16301f",
    icons: [
      { src: "/icon.png", sizes: "256x256", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { src: "/images/brand/emblem.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
