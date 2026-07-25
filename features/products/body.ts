import type { ContentLocale } from "@/lib/content/types";
import { productContentDefinition } from "./content-schema";

export const loadProductBody = (slug: string, locale: ContentLocale) =>
  productContentDefinition.loadBody(slug, locale);
