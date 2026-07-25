import path from "node:path";
import { articleContentDefinition } from "../features/engineering";
import { productContentDefinition } from "../features/products";
import { researchContentDefinition } from "../features/research";
import { loadContentRepository } from "../lib/content/repository";

const repository = await loadContentRepository({
  root: path.join(process.cwd(), "content"),
  definitions: [
    articleContentDefinition,
    researchContentDefinition,
    productContentDefinition,
  ],
});

console.log(
  `Content valid: ${repository.all.length} entries, ${repository.publicEntries.length} public`,
);
