import type { ContentLocale } from "@/lib/content/types";
import { researchContentDefinition } from "./content-schema";

export const loadResearchBody = (slug: string, locale: ContentLocale) =>
  researchContentDefinition.loadBody(slug, locale);
