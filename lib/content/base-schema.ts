import { z } from "zod";
import {
  contentKinds,
  contentLocales,
  publicationStatuses,
  type ContentLocale,
} from "./types";

const nonEmpty = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const stableId = z
  .string()
  .regex(/^(article|research|product):[a-z0-9]+(?:-[a-z0-9]+)*$/);

const uniqueArray = <T extends z.ZodTypeAny>(item: T) =>
  z.array(item).superRefine((items, context) => {
    if (
      new Set(items.map((value) => JSON.stringify(value))).size !== items.length
    ) {
      context.addIssue({ code: "custom", message: "items must be unique" });
    }
  });

export const localizedTextSchema = z
  .object({ zh: nonEmpty, en: nonEmpty })
  .strict();

export const dateStringSchema = z.iso.date();

export const baseMetaSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: stableId,
    slug,
    status: z.enum(publicationStatuses),
    createdAt: dateStringSchema,
    updatedAt: dateStringSchema,
    tags: uniqueArray(slug),
    relatedIds: uniqueArray(stableId),
  })
  .strict();

export const localeFrontmatterSchema = z
  .object({
    title: nonEmpty,
    description: nonEmpty,
    seo: z.object({ title: nonEmpty, description: nonEmpty }).strict(),
  })
  .strict();

export const tagRegistrySchema = z
  .array(z.object({ id: slug, label: localizedTextSchema }).strict())
  .superRefine((tags, context) => {
    const seen = new Set<string>();
    tags.forEach((tag, index) => {
      if (seen.has(tag.id)) {
        context.addIssue({
          code: "custom",
          path: [index, "id"],
          message: "Tag ids must be unique",
        });
      }
      seen.add(tag.id);
    });
  });

export const reservationRegistrySchema = z.array(
  z
    .object({
      id: stableId,
      kind: z.enum(contentKinds),
      slug,
      label: nonEmpty,
    })
    .strict(),
);

export function parseContentLocale(value: string): ContentLocale | null {
  if (value === "zh-CN") return "zh";
  return contentLocales.includes(value as ContentLocale)
    ? (value as ContentLocale)
    : null;
}
