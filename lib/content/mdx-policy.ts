import { compile } from "@mdx-js/mdx";
import { visit } from "unist-util-visit";
import type { ContentIssue } from "./errors";

const safeElements = new Set([
  "a",
  "blockquote",
  "br",
  "code",
  "details",
  "div",
  "em",
  "figcaption",
  "figure",
  "h1",
  "h2",
  "h3",
  "h4",
  "hr",
  "img",
  "kbd",
  "li",
  "mark",
  "ol",
  "p",
  "pre",
  "section",
  "span",
  "strong",
  "sub",
  "summary",
  "sup",
  "table",
  "tbody",
  "td",
  "th",
  "thead",
  "tr",
  "ul",
]);
const forbiddenElements = new Set(["script", "style", "iframe"]);
const forbiddenAttributes = new Set([
  "classname",
  "dangerouslysetinnerhtml",
  "style",
]);

function isRootRelativeUrl(url: string) {
  return (
    url.startsWith("/") &&
    !url.startsWith("//") &&
    !url.includes("\\") &&
    !/[\t\n\r]/.test(url)
  );
}

function isAllowedLink(url: string) {
  return (
    url.startsWith("https://") || isRootRelativeUrl(url) || url.startsWith("#")
  );
}

function hasOnlyRootRelativeSrcSetImages(value: string) {
  if (!value.trim()) return true;

  return value.split(",").every((candidate) => {
    const [url = ""] = candidate.trim().split(/\s+/, 1);
    return isRootRelativeUrl(url);
  });
}

export async function validateMdxSource(
  source: string,
  file: string,
): Promise<ContentIssue[]> {
  const issues: ContentIssue[] = [];
  const issue = (message: string) =>
    issues.push({ code: "CONTENT_MDX_POLICY", file, path: "body", message });

  try {
    await compile(source, {
      remarkPlugins: [
        () => (tree) => {
          const definitions = new Map<string, string>();
          visit(
            tree,
            "definition",
            (node: { identifier?: unknown; url?: unknown }) => {
              definitions.set(
                String(node.identifier ?? ""),
                String(node.url ?? ""),
              );
            },
          );

          visit(tree, (node: Record<string, unknown>) => {
            const type = String(node.type ?? "");
            if (
              ["mdxjsEsm", "mdxFlowExpression", "mdxTextExpression"].includes(
                type,
              )
            ) {
              issue(`MDX node ${type} is forbidden`);
            }
            if (type === "heading" && node.depth === 1) {
              issue(
                "MDX body headings must start at level 2 because the route owns the page h1",
              );
            }
            if (type === "link") {
              const url = String(node.url ?? "");
              if (!isAllowedLink(url)) {
                issue(
                  `Link URL must be HTTPS, root-relative, or a fragment: ${url}`,
                );
              }
            }
            if (type === "linkReference") {
              const url = definitions.get(String(node.identifier ?? ""));
              if (url !== undefined && !isAllowedLink(url)) {
                issue(
                  `Link URL must be HTTPS, root-relative, or a fragment: ${url}`,
                );
              }
            }
            if (type === "image") {
              const url = String(node.url ?? "");
              if (!isRootRelativeUrl(url)) {
                issue(`Image URL must be root-relative: ${url}`);
              }
            }
            if (type === "imageReference") {
              const url = definitions.get(String(node.identifier ?? ""));
              if (url !== undefined && !isRootRelativeUrl(url)) {
                issue(`Image URL must be root-relative: ${url}`);
              }
            }
            if (type === "mdxJsxFlowElement" || type === "mdxJsxTextElement") {
              const name = String(node.name ?? "");
              if (forbiddenElements.has(name) || !safeElements.has(name)) {
                issue(`MDX element is not allowed: ${name}`);
              }
              if (name === "h1") {
                issue(
                  "MDX body headings must start at level 2 because the route owns the page h1",
                );
              }
              for (const attribute of (node.attributes as
                Array<Record<string, unknown>> | undefined) ?? []) {
                const attributeType = String(attribute.type ?? "");
                const attributeName = String(attribute.name ?? "");
                const normalizedAttributeName = attributeName.toLowerCase();
                const attributeValue =
                  typeof attribute.value === "string" ? attribute.value : "";
                if (
                  attributeType === "mdxJsxExpressionAttribute" ||
                  normalizedAttributeName.startsWith("on") ||
                  forbiddenAttributes.has(normalizedAttributeName) ||
                  typeof attribute.value === "object"
                ) {
                  issue(
                    `MDX attribute is not allowed: ${attributeName || attributeType}`,
                  );
                }
                if (
                  name === "a" &&
                  normalizedAttributeName === "href" &&
                  !isAllowedLink(attributeValue)
                ) {
                  issue(
                    `Link URL must be HTTPS, root-relative, or a fragment: ${attributeValue}`,
                  );
                }
                if (
                  name === "img" &&
                  normalizedAttributeName === "src" &&
                  !isRootRelativeUrl(attributeValue)
                ) {
                  issue(`Image URL must be root-relative: ${attributeValue}`);
                }
                if (
                  name === "img" &&
                  normalizedAttributeName === "srcset" &&
                  !hasOnlyRootRelativeSrcSetImages(attributeValue)
                ) {
                  issue(
                    `Image srcSet URLs must be root-relative: ${attributeValue}`,
                  );
                }
              }
            }
          });
        },
      ],
    });
  } catch (error) {
    issues.push({
      code: "CONTENT_MDX_INVALID",
      file,
      path: "body",
      message:
        error instanceof Error ? error.message : "MDX compilation failed",
    });
  }

  return issues;
}
