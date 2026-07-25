import { z } from "zod";
import {
  baseMetaSchema,
  dateStringSchema,
  localizedTextSchema,
} from "@/lib/content/base-schema";
import type { ContentDomainDefinition } from "@/lib/content/types";

const localId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const namedItem = z
  .object({
    id: localId,
    title: localizedTextSchema,
    description: localizedTextSchema,
  })
  .strict();
const uniqueBy = <T>(items: T[], key: (item: T) => string) =>
  new Set(items.map(key)).size === items.length;

export const productMetaSchema = baseMetaSchema
  .extend({
    stage: z.enum([
      "concept",
      "alpha",
      "beta",
      "stable",
      "maintenance",
      "retired",
    ]),
    demoUrl: z
      .url()
      .refine((url) => url.startsWith("https://"), "HTTPS required")
      .optional(),
    architecture: localizedTextSchema,
    versions: z
      .array(
        z
          .object({
            version: z.string().trim().min(1),
            releasedAt: dateStringSchema,
            notes: localizedTextSchema,
          })
          .strict(),
      )
      .min(1)
      .refine(
        (items) => uniqueBy(items, (item) => item.version),
        "versions must be unique",
      ),
    capabilities: z
      .array(namedItem)
      .min(1)
      .refine(
        (items) => uniqueBy(items, (item) => item.id),
        "capability ids must be unique",
      ),
    limitations: z
      .array(namedItem)
      .min(1)
      .refine(
        (items) => uniqueBy(items, (item) => item.id),
        "limitation ids must be unique",
      ),
  })
  .strict()
  .refine((value) => value.id.startsWith("product:"), {
    path: ["id"],
    message: "Product id must start with product:",
  });

export type ProductMeta = z.infer<typeof productMetaSchema>;

export const productContentDefinition: ContentDomainDefinition<ProductMeta> = {
  kind: "product",
  directory: "products",
  routeSegment: "products",
  schema: productMetaSchema,
  loadBody: (slug, locale) =>
    import(`../../content/products/${slug}/${locale}.mdx`),
};
