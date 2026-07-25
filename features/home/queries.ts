import { getAllArticles } from "@/features/engineering";
import { getAllProducts } from "@/features/products";
import { getAllResearch } from "@/features/research";
import type {
  ContentLocale,
  ContentRepository,
  LocalizedContentEntry,
} from "@/lib/content";

export type SelectedHomeContent = {
  engineering: LocalizedContentEntry | null;
  research: LocalizedContentEntry | null;
  products: LocalizedContentEntry | null;
};

export function getSelectedHomeContent(
  repository: ContentRepository,
  locale: ContentLocale,
): SelectedHomeContent {
  return {
    engineering: getAllArticles(repository, locale)[0] ?? null,
    research: getAllResearch(repository, locale)[0] ?? null,
    products: getAllProducts(repository, locale)[0] ?? null,
  };
}
