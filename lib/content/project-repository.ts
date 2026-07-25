import path from "node:path";
import { articleContentDefinition } from "@/features/engineering";
import { productContentDefinition } from "@/features/products";
import { researchContentDefinition } from "@/features/research";
import { loadContentRepository } from "./repository";

let projectRepository: ReturnType<typeof loadContentRepository> | undefined;

export function getProjectContentRepository() {
  projectRepository ??= loadContentRepository({
    root: path.join(process.cwd(), "content"),
    definitions: [
      articleContentDefinition,
      researchContentDefinition,
      productContentDefinition,
    ],
  });
  return projectRepository;
}
