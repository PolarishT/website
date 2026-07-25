export type ContentIssueCode =
  | "CONTENT_SCHEMA_INVALID"
  | "CONTENT_LOCALE_MISSING"
  | "CONTENT_FRONTMATTER_INVALID"
  | "CONTENT_BODY_EMPTY"
  | "CONTENT_ID_DUPLICATE"
  | "CONTENT_SLUG_DUPLICATE"
  | "CONTENT_TAG_UNKNOWN"
  | "CONTENT_DATE_ORDER_INVALID"
  | "CONTENT_RELATION_MISSING"
  | "CONTENT_RELATION_SELF"
  | "CONTENT_RELATION_NOT_PUBLIC"
  | "CONTENT_MDX_INVALID"
  | "CONTENT_MDX_POLICY"
  | "CONTENT_RESERVED_CONFLICT"
  | "SITE_URL_INVALID";

export type ContentIssue = {
  code: ContentIssueCode;
  file: string;
  path: string;
  message: string;
};

export function sortContentIssues(issues: readonly ContentIssue[]) {
  return [...issues].sort((left, right) =>
    [left.file, left.path, left.code]
      .join("\0")
      .localeCompare([right.file, right.path, right.code].join("\0")),
  );
}

export function formatContentIssues(issues: readonly ContentIssue[]) {
  return sortContentIssues(issues)
    .map(
      (issue) =>
        `${issue.code}\n${issue.file}\n${issue.path}\n${issue.message}`,
    )
    .join("\n\n");
}

export class ContentValidationError extends Error {
  readonly issues: readonly ContentIssue[];

  constructor(issues: readonly ContentIssue[]) {
    const sorted = sortContentIssues(issues);
    super(`Content validation failed:\n\n${formatContentIssues(sorted)}`);
    this.name = "ContentValidationError";
    this.issues = sorted;
  }
}
