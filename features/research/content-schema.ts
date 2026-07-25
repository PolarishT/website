import { z } from "zod";
import {
  baseMetaSchema,
  dateStringSchema,
  localizedTextSchema,
} from "@/lib/content/base-schema";
import type { ContentDomainDefinition } from "@/lib/content/types";

const localId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const uniqueById = <T extends { id: string }>(items: T[]) =>
  new Set(items.map((item) => item.id)).size === items.length;

const timelineItemSchema = z
  .object({
    id: localId,
    date: dateStringSchema,
    title: localizedTextSchema,
    summary: localizedTextSchema,
  })
  .strict();

const experimentSchema = z
  .object({
    id: localId,
    status: z.enum([
      "planned",
      "running",
      "succeeded",
      "failed",
      "inconclusive",
    ]),
    startedAt: dateStringSchema,
    endedAt: dateStringSchema.optional(),
    title: localizedTextSchema,
    method: localizedTextSchema,
    result: localizedTextSchema,
  })
  .strict()
  .refine((value) => !value.endedAt || value.endedAt >= value.startedAt, {
    path: ["endedAt"],
    message: "endedAt must not precede startedAt",
  });

const referenceSchema = z
  .object({
    id: localId,
    url: z.url().refine((url) => url.startsWith("https://"), "HTTPS required"),
    title: localizedTextSchema,
  })
  .strict();

export const researchMetaSchema = baseMetaSchema
  .extend({
    stage: z.enum(["planned", "active", "paused", "completed"]),
    timeline: z
      .array(timelineItemSchema)
      .min(1)
      .refine(uniqueById, "timeline ids must be unique"),
    experiments: z
      .array(experimentSchema)
      .min(1)
      .refine(uniqueById, "experiment ids must be unique"),
    references: z
      .array(referenceSchema)
      .min(1)
      .refine(uniqueById, "reference ids must be unique"),
    conclusions: z
      .object({
        zh: z.array(z.string().trim().min(1)).min(1),
        en: z.array(z.string().trim().min(1)).min(1),
      })
      .strict(),
  })
  .strict()
  .refine((value) => value.id.startsWith("research:"), {
    path: ["id"],
    message: "Research id must start with research:",
  });

export type ResearchMeta = z.infer<typeof researchMetaSchema>;

export const researchContentDefinition: ContentDomainDefinition<ResearchMeta> =
  {
    kind: "research",
    directory: "research",
    routeSegment: "research",
    schema: researchMetaSchema,
    loadBody: (slug, locale) =>
      import(`../../content/research/${slug}/${locale}.mdx`),
  };
