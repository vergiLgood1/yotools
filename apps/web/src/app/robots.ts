import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/shared/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/tools",
          "/downloader",
          "/qr",
          "/image-optimizer",
          "/json",
          "/color-converter",
          "/pdf-toolkit",
          "/analytics",
        ],
        disallow: ["/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
