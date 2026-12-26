import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://acada-gamma.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date();
  return ["/", "/features", "/how-it-works", "/use-cases"].map((route) => ({
    url: new URL(route, siteUrl).toString(),
    lastModified: updated,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : 0.7,
  }));
}
