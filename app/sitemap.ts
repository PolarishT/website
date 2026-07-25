import type { MetadataRoute } from "next";
import {
  buildSitemapEntries,
  getProjectContentRepository,
  getSiteUrl,
} from "@/lib/content";
import { buildPlatformSitemapEntries } from "@/lib/site-seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const repository = await getProjectContentRepository();
  return [
    ...buildPlatformSitemapEntries(getSiteUrl()),
    ...buildSitemapEntries(repository, getSiteUrl()),
  ];
}
