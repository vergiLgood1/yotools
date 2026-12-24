import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/shared/lib/site-url";

const LAST_MODIFIED = new Date("2026-12-04T00:00:00.000Z");

const SITEMAP_ROUTES: Array<{ path: string; priority: number }> = [
  { path: "/", priority: 1 },
  { path: "/tools", priority: 0.9 },
  { path: "/downloader", priority: 0.9 },
  { path: "/qr", priority: 0.9 },
  { path: "/image-optimizer", priority: 0.9 },
  { path: "/json", priority: 0.9 },
  { path: "/color-converter", priority: 0.9 },
  { path: "/pdf-toolkit", priority: 0.9 },
  { path: "/analytics", priority: 0.8 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return SITEMAP_ROUTES.map(({ path, priority }) => ({
    url: `${siteUrl}${path}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "weekly",
    priority,
  }));
}
