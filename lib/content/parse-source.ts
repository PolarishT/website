import { readFile } from "node:fs/promises";
import matter from "gray-matter";
import { localeFrontmatterSchema } from "./base-schema";
import type { ContentIssue } from "./errors";
import { validateMdxSource } from "./mdx-policy";
import type { ContentLocale, ParsedLocaleSource } from "./types";

type ParseLocaleSourceResult = {
  source?: ParsedLocaleSource;
  issues: ContentIssue[];
};

export async function parseLocaleSource(
  file: string,
  locale: ContentLocale,
): Promise<ParseLocaleSourceResult> {
  const raw = await readFile(file, "utf8");
  let parsed: ReturnType<typeof matter>;

  try {
    parsed = matter(raw);
  } catch (error) {
    return {
      issues: [
        {
          code: "CONTENT_FRONTMATTER_INVALID",
          file,
          path: "frontmatter",
          message:
            error instanceof Error
              ? error.message
              : "Frontmatter parsing failed",
        },
      ],
    };
  }

  const issues = await validateMdxSource(parsed.content, file);
  const frontmatter = localeFrontmatterSchema.safeParse(parsed.data);

  if (!frontmatter.success) {
    issues.push({
      code: "CONTENT_FRONTMATTER_INVALID",
      file,
      path: "frontmatter",
      message: frontmatter.error.issues
        .map((item) => `${item.path.join(".")}: ${item.message}`)
        .join("; "),
    });
  }
  if (!parsed.content.trim()) {
    issues.push({
      code: "CONTENT_BODY_EMPTY",
      file,
      path: "body",
      message: "MDX body must not be empty",
    });
  }
  if (!frontmatter.success || !parsed.content.trim() || issues.length > 0) {
    return { issues };
  }
  return {
    source: {
      locale,
      file,
      frontmatter: frontmatter.data,
      body: parsed.content.trim(),
    },
    issues,
  };
}
