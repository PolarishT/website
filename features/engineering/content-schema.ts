import { z } from "zod";
import { baseMetaSchema, localizedTextSchema } from "@/lib/content/base-schema";
import type { ContentDomainDefinition } from "@/lib/content/types";

export const articleMetaSchema = baseMetaSchema
  .extend({
    category: z.enum([
      "architecture",
      "reliability",
      "developer-tooling",
      "ai-systems",
      "frontend",
      "platform",
    ]),
    readingMinutes: z.number().int().positive(),
    technologies: z
      .array(z.string().trim().min(1))
      .min(1)
      .refine(
        (items) => new Set(items).size === items.length,
        "technologies must be unique",
      ),
    technicalContext: localizedTextSchema,
  })
  .strict()
  .refine((value) => value.id.startsWith("article:"), {
    path: ["id"],
    message: "Article id must start with article:",
  });

export type ArticleMeta = z.infer<typeof articleMetaSchema>;

export const articleContentDefinition: ContentDomainDefinition<ArticleMeta> = {
  kind: "article",
  directory: "articles",
  routeSegment: "engineering",
  schema: articleMetaSchema,
  loadBody: (slug, locale) =>
    import(`../../content/articles/${slug}/${locale}.mdx`),
};
