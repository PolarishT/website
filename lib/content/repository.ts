import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import type { ZodType } from "zod";
import {
  baseMetaSchema,
  reservationRegistrySchema,
  tagRegistrySchema,
} from "./base-schema";
import {
  ContentValidationError,
  type ContentIssue,
  type ContentIssueCode,
} from "./errors";
import { parseLocaleSource } from "./parse-source";
import {
  contentLocales,
  type BaseContentMeta,
  type ContentDomainDefinition,
  type ContentKind,
  type ContentLocale,
  type ContentRepository,
  type LocalizedText,
  type ParsedContentEntry,
  type ParsedLocaleSource,
} from "./types";

type Reservation = {
  id: string;
  kind: ContentKind;
  slug: string;
  label: string;
};

type RegistryTag = {
  id: string;
  label: LocalizedText;
};

type CandidateMeta = Partial<
  Pick<
    BaseContentMeta,
    "id" | "slug" | "status" | "createdAt" | "updatedAt" | "tags" | "relatedIds"
  >
>;

type ContentCandidate = {
  kind: ContentDomainDefinition["kind"];
  directory: string;
  metaFile: string;
  meta?: CandidateMeta;
  entry?: ParsedContentEntry;
};

function isMissingFile(error: unknown): error is NodeJS.ErrnoException {
  return (
    error instanceof Error &&
    "code" in error &&
    (error as NodeJS.ErrnoException).code === "ENOENT"
  );
}

function addIssue(
  issues: ContentIssue[],
  code: ContentIssueCode,
  file: string,
  issuePath: string,
  message: string,
) {
  issues.push({ code, file, path: issuePath, message });
}

function zodPath(pathSegments: readonly PropertyKey[], fallback: string) {
  const value = pathSegments.map(String).join(".");
  return value || fallback;
}

function parseCandidateMeta(value: unknown): CandidateMeta | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return undefined;
  }

  const raw = value as Record<string, unknown>;
  const id = baseMetaSchema.shape.id.safeParse(raw.id);
  const slug = baseMetaSchema.shape.slug.safeParse(raw.slug);
  const status = baseMetaSchema.shape.status.safeParse(raw.status);
  const createdAt = baseMetaSchema.shape.createdAt.safeParse(raw.createdAt);
  const updatedAt = baseMetaSchema.shape.updatedAt.safeParse(raw.updatedAt);
  const tags = baseMetaSchema.shape.tags.safeParse(raw.tags);
  const relatedIds = baseMetaSchema.shape.relatedIds.safeParse(raw.relatedIds);

  return {
    ...(id.success ? { id: id.data } : {}),
    ...(slug.success ? { slug: slug.data } : {}),
    ...(status.success ? { status: status.data } : {}),
    ...(createdAt.success ? { createdAt: createdAt.data } : {}),
    ...(updatedAt.success ? { updatedAt: updatedAt.data } : {}),
    ...(tags.success ? { tags: tags.data } : {}),
    ...(relatedIds.success ? { relatedIds: relatedIds.data } : {}),
  };
}

async function parseJsonRegistry<T>({
  file,
  schema,
  fallback,
  path: issuePath,
  issues,
}: {
  file: string;
  schema: ZodType<T>;
  fallback: T;
  path: string;
  issues: ContentIssue[];
}): Promise<T> {
  const raw = await readFile(file, "utf8");
  let value: unknown;

  try {
    value = JSON.parse(raw);
  } catch (error) {
    addIssue(
      issues,
      "CONTENT_SCHEMA_INVALID",
      file,
      issuePath,
      error instanceof Error ? error.message : "Invalid JSON",
    );
    return fallback;
  }

  const result = schema.safeParse(value);
  if (result.success) {
    return result.data;
  }
  for (const issue of result.error.issues) {
    addIssue(
      issues,
      "CONTENT_SCHEMA_INVALID",
      file,
      zodPath(issue.path, issuePath),
      issue.message,
    );
  }
  return fallback;
}

async function readMeta(
  file: string,
  definition: ContentDomainDefinition,
  issues: ContentIssue[],
): Promise<{
  baseMeta?: CandidateMeta;
  domainMeta?: BaseContentMeta;
}> {
  let raw: string;
  try {
    raw = await readFile(file, "utf8");
  } catch (error) {
    if (!isMissingFile(error)) {
      throw error;
    }
    addIssue(
      issues,
      "CONTENT_SCHEMA_INVALID",
      file,
      "meta",
      "Required meta.json file is missing",
    );
    return {};
  }

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch (error) {
    addIssue(
      issues,
      "CONTENT_SCHEMA_INVALID",
      file,
      "meta",
      error instanceof Error ? error.message : "Invalid JSON",
    );
    return {};
  }

  const baseMeta = parseCandidateMeta(value);
  const domainResult = definition.schema.safeParse(value);
  if (!domainResult.success) {
    for (const issue of domainResult.error.issues) {
      addIssue(
        issues,
        "CONTENT_SCHEMA_INVALID",
        file,
        zodPath(issue.path, "meta"),
        issue.message,
      );
    }
  }

  return {
    baseMeta,
    domainMeta: domainResult.success ? domainResult.data : undefined,
  };
}

async function parseSources(
  directory: string,
  issues: ContentIssue[],
): Promise<Partial<Record<ContentLocale, ParsedLocaleSource>>> {
  const sources: Partial<Record<ContentLocale, ParsedLocaleSource>> = {};

  for (const locale of contentLocales) {
    const file = path.join(directory, `${locale}.mdx`);
    try {
      const result = await parseLocaleSource(file, locale);
      issues.push(...result.issues);
      if (result.source) {
        sources[locale] = result.source;
      }
    } catch (error) {
      if (!isMissingFile(error)) {
        throw error;
      }
      addIssue(
        issues,
        "CONTENT_LOCALE_MISSING",
        file,
        locale,
        `Required ${locale} locale file is missing`,
      );
    }
  }

  return sources;
}

async function loadCandidate(
  definition: ContentDomainDefinition,
  directory: string,
): Promise<{ candidate: ContentCandidate; issues: ContentIssue[] }> {
  const issues: ContentIssue[] = [];
  const metaFile = path.join(directory, "meta.json");
  const directoryName = path.basename(directory);
  const { baseMeta, domainMeta } = await readMeta(metaFile, definition, issues);

  if (baseMeta?.slug !== undefined && baseMeta.slug !== directoryName) {
    addIssue(
      issues,
      "CONTENT_SCHEMA_INVALID",
      metaFile,
      "slug",
      `Metadata slug "${baseMeta.slug}" must match directory "${directoryName}"`,
    );
  }
  if (
    baseMeta?.createdAt !== undefined &&
    baseMeta.updatedAt !== undefined &&
    baseMeta.updatedAt < baseMeta.createdAt
  ) {
    addIssue(
      issues,
      "CONTENT_DATE_ORDER_INVALID",
      metaFile,
      "updatedAt",
      "updatedAt must not precede createdAt",
    );
  }

  const sources = await parseSources(directory, issues);
  let entry: ParsedContentEntry | undefined;
  if (
    issues.length === 0 &&
    domainMeta !== undefined &&
    sources.zh !== undefined &&
    sources.en !== undefined
  ) {
    entry = {
      kind: definition.kind,
      directory,
      metaFile,
      meta: domainMeta,
      sources: { zh: sources.zh, en: sources.en },
    };
  }

  return {
    candidate: {
      kind: definition.kind,
      directory,
      metaFile,
      meta: baseMeta,
      entry,
    },
    issues,
  };
}

function addDuplicateIssues(
  candidates: readonly ContentCandidate[],
  key: (candidate: ContentCandidate) => string | undefined,
  code: "CONTENT_ID_DUPLICATE" | "CONTENT_SLUG_DUPLICATE",
  field: "id" | "slug",
  issues: ContentIssue[],
) {
  const groups = new Map<string, ContentCandidate[]>();
  for (const candidate of candidates) {
    const value = key(candidate);
    if (value === undefined) {
      continue;
    }
    const group = groups.get(value) ?? [];
    group.push(candidate);
    groups.set(value, group);
  }

  for (const [value, group] of groups) {
    if (group.length < 2) {
      continue;
    }
    for (const candidate of group) {
      addIssue(
        issues,
        code,
        candidate.metaFile,
        field,
        `${field === "id" ? "Content id" : "Content slug"} "${value}" is duplicated`,
      );
    }
  }
}

function validateGlobalIntegrity({
  candidates,
  tags,
  reservations,
  issues,
}: {
  candidates: readonly ContentCandidate[];
  tags: readonly RegistryTag[];
  reservations: readonly Reservation[];
  issues: ContentIssue[];
}) {
  addDuplicateIssues(
    candidates,
    (candidate) => candidate.meta?.id,
    "CONTENT_ID_DUPLICATE",
    "id",
    issues,
  );
  addDuplicateIssues(
    candidates,
    (candidate) =>
      candidate.meta?.slug
        ? `${candidate.kind}:${candidate.meta.slug}`
        : undefined,
    "CONTENT_SLUG_DUPLICATE",
    "slug",
    issues,
  );

  const knownTags = new Set(tags.map((tag) => tag.id));
  const reservedIds = new Set(
    reservations.map((reservation) => reservation.id),
  );
  const reservedSlugs = new Set(
    reservations.map(
      (reservation) => `${reservation.kind}:${reservation.slug}`,
    ),
  );
  const candidatesById = new Map<string, ContentCandidate>();
  for (const candidate of candidates) {
    if (candidate.meta?.id && !candidatesById.has(candidate.meta.id)) {
      candidatesById.set(candidate.meta.id, candidate);
    }
  }

  for (const candidate of candidates) {
    const meta = candidate.meta;
    if (!meta) {
      continue;
    }

    if (meta.id && reservedIds.has(meta.id)) {
      addIssue(
        issues,
        "CONTENT_RESERVED_CONFLICT",
        candidate.metaFile,
        "id",
        `Content id "${meta.id}" is reserved`,
      );
    }
    if (meta.slug && reservedSlugs.has(`${candidate.kind}:${meta.slug}`)) {
      addIssue(
        issues,
        "CONTENT_RESERVED_CONFLICT",
        candidate.metaFile,
        "slug",
        `Content slug "${candidate.kind}:${meta.slug}" is reserved`,
      );
    }

    meta.tags?.forEach((tag, index) => {
      if (!knownTags.has(tag)) {
        addIssue(
          issues,
          "CONTENT_TAG_UNKNOWN",
          candidate.metaFile,
          `tags.${index}`,
          `Unknown tag "${tag}"`,
        );
      }
    });

    meta.relatedIds?.forEach((relatedId, index) => {
      const relationPath = `relatedIds.${index}`;
      if (meta.id && relatedId === meta.id) {
        addIssue(
          issues,
          "CONTENT_RELATION_SELF",
          candidate.metaFile,
          relationPath,
          `Content entry "${meta.id}" must not relate to itself`,
        );
        return;
      }

      const target = candidatesById.get(relatedId);
      if (!target?.meta) {
        addIssue(
          issues,
          "CONTENT_RELATION_MISSING",
          candidate.metaFile,
          relationPath,
          `Related content "${relatedId}" does not exist`,
        );
        return;
      }
      if (
        meta.status !== undefined &&
        meta.status !== "draft" &&
        target.meta.status === "draft"
      ) {
        addIssue(
          issues,
          "CONTENT_RELATION_NOT_PUBLIC",
          candidate.metaFile,
          relationPath,
          `Public content "${meta.id}" must not reference draft content "${relatedId}"`,
        );
      }
    });
  }
}

export async function loadContentRepository({
  root,
  definitions,
}: {
  root: string;
  definitions: readonly ContentDomainDefinition[];
}): Promise<ContentRepository> {
  const issues: ContentIssue[] = [];
  const tagRegistry = await parseJsonRegistry({
    file: path.join(root, "tags.json"),
    schema: tagRegistrySchema,
    fallback: [],
    path: "tags",
    issues,
  });
  const reservations = await parseJsonRegistry({
    file: path.join(root, "reserved-ids.json"),
    schema: reservationRegistrySchema,
    fallback: [],
    path: "reservations",
    issues,
  });

  const candidates: ContentCandidate[] = [];
  for (const definition of definitions) {
    const domainDirectory = path.join(root, definition.directory);
    const directoryNames = (
      await readdir(domainDirectory, { withFileTypes: true })
    )
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
    const loaded = await Promise.all(
      directoryNames.map((name) =>
        loadCandidate(definition, path.join(domainDirectory, name)),
      ),
    );
    for (const result of loaded) {
      candidates.push(result.candidate);
      issues.push(...result.issues);
    }
  }

  candidates.sort((left, right) => left.metaFile.localeCompare(right.metaFile));
  validateGlobalIntegrity({
    candidates,
    tags: tagRegistry,
    reservations,
    issues,
  });

  if (issues.length > 0) {
    throw new ContentValidationError(issues);
  }

  const entries = candidates
    .flatMap((candidate) => (candidate.entry ? [candidate.entry] : []))
    .sort((left, right) => left.meta.id.localeCompare(right.meta.id));
  const byId = new Map(entries.map((entry) => [entry.meta.id, entry]));
  const tags = new Map(tagRegistry.map((tag) => [tag.id, tag.label]));
  const publicEntries = entries
    .filter((entry) => entry.meta.status !== "draft")
    .sort(
      (left, right) =>
        right.meta.updatedAt.localeCompare(left.meta.updatedAt) ||
        left.meta.id.localeCompare(right.meta.id),
    );
  return { all: entries, publicEntries, byId, tags };
}
