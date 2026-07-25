import type { ContentLocale } from "@/lib/content/types";
import { articleContentDefinition } from "./content-schema";

export const loadArticleBody = (slug: string, locale: ContentLocale) =>
  articleContentDefinition.loadBody(slug, locale);
