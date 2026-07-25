import type { MetadataRoute } from "next";
import {
  buildSitemapEntries,
  getProjectContentRepository,
  getSiteUrl,
} from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const repository = await getProjectContentRepository();
  return [
    {
      url: getSiteUrl().href,
      lastModified: new Date("2026-07-25"),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...buildSitemapEntries(repository, getSiteUrl()),
  ];
}
