import { writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { articleContentDefinition } from "@/features/engineering";
import { productContentDefinition } from "@/features/products";
import { researchContentDefinition } from "@/features/research";
import { ContentValidationError } from "@/lib/content/errors";
import { getProjectContentRepository } from "@/lib/content/project-repository";
import {
  getAllContent,
  getContentBySlug,
  getRelatedContent,
  getStaticContentParams,
} from "@/lib/content/queries";
import { loadContentRepository } from "@/lib/content/repository";
import {
  createValidCycleEntries,
  writeContentFixture,
} from "@/tests/fixtures/content-fixture";

const definitions = [
  articleContentDefinition,
  researchContentDefinition,
  productContentDefinition,
];

function mutate(
  change: (entries: ReturnType<typeof createValidCycleEntries>) => void,
) {
  const entries = structuredClone(createValidCycleEntries());
  change(entries);
  return entries;
}

const validCycleEntries = createValidCycleEntries();
const selfRelationEntries = mutate((entries) => {
  entries[0].meta.relatedIds = ["article:example"];
});
const missingRelationEntries = mutate((entries) => {
  entries[0].meta.relatedIds = ["research:missing"];
});
const publicToDraftEntries = mutate((entries) => {
  entries[1].meta.status = "draft";
});
const reservedConflictEntries = mutate((entries) => {
  entries[2].meta.id = "product:sales-agent";
  entries[2].meta.slug = "sales-agent";
  entries[2].slug = "sales-agent";
});
const reversedDateEntries = mutate((entries) => {
  entries[0].meta.createdAt = "2026-07-25";
  entries[0].meta.updatedAt = "2026-07-24";
});
const invalidAggregateEntries = mutate((entries) => {
  entries[0].en = null;
  entries[0].meta.tags = ["unknown-tag"];
  entries[1].meta.id = "article:example";
});
const duplicateSlugEntries = mutate((entries) => {
  entries.push({
    ...structuredClone(entries[0]),
    slug: "duplicate-example",
    meta: {
      ...structuredClone(entries[0].meta),
      id: "article:duplicate-example",
      slug: "example",
      relatedIds: [],
    },
  });
});
const malformedRegistryAggregateEntries = mutate((entries) => {
  entries[1].meta.id = "article:example";
  entries[2].meta.relatedIds = ["research:missing"];
});
const invalidFieldAggregateEntries = mutate((entries) => {
  entries[0].meta.createdAt = "not-a-date";
  entries[0].meta.tags = ["unknown-tag"];
});
const duplicateUnknownTagEntries = mutate((entries) => {
  entries[0].meta.tags = ["unknown-tag", "unknown-tag"];
});
const duplicateInvalidRelationEntries = mutate((entries) => {
  entries[0].meta.relatedIds = [
    "article:example",
    "article:example",
    "research:missing",
    "research:missing",
    "research:example",
  ];
  entries[1].meta.status = "draft";
});
const validTag = {
  id: "content-platform",
  label: { zh: "内容平台", en: "Content platform" },
};
const invalidTag = {
  id: "Invalid Tag",
  label: { zh: "无效", en: "Invalid" },
};
const validExampleReservation = {
  id: "product:example",
  kind: "product",
  slug: "example",
  label: "Example product",
};
const invalidReservation = {
  id: "invalid-reservation",
  kind: "product",
  slug: "invalid-reservation",
  label: "Invalid reservation",
};

async function expectCode(
  root: string,
  code: ContentValidationError["issues"][number]["code"],
) {
  await expect(
    loadContentRepository({ root, definitions }),
  ).rejects.toMatchObject({
    issues: expect.arrayContaining([expect.objectContaining({ code })]),
  });
}

async function loadIssues(root: string) {
  try {
    await loadContentRepository({ root, definitions });
  } catch (error) {
    expect(error).toBeInstanceOf(ContentValidationError);
    if (error instanceof ContentValidationError) {
      return error.issues;
    }
    throw error;
  }
  throw new Error("Expected content validation to fail");
}

describe("content repository", () => {
  it("loads a valid cross-domain relation cycle deterministically", async () => {
    const root = await writeContentFixture({ entries: validCycleEntries });
    const repository = await loadContentRepository({ root, definitions });
    expect(repository.all.map((entry) => entry.meta.id)).toEqual([
      "article:example",
      "product:example",
      "research:example",
    ]);
    expect(repository.publicEntries).toHaveLength(3);
  });

  it("aggregates missing locale, duplicate id, and unknown tag issues", async () => {
    const root = await writeContentFixture({
      entries: invalidAggregateEntries,
    });
    await expect(
      loadContentRepository({ root, definitions }),
    ).rejects.toMatchObject({
      issues: expect.arrayContaining([
        expect.objectContaining({ code: "CONTENT_LOCALE_MISSING" }),
        expect.objectContaining({ code: "CONTENT_ID_DUPLICATE" }),
        expect.objectContaining({ code: "CONTENT_TAG_UNKNOWN" }),
      ]),
    });
  });

  it("reports duplicate slugs on both same-kind metadata files", async () => {
    const root = await writeContentFixture({ entries: duplicateSlugEntries });
    const issues = await loadIssues(root);

    expect(
      issues.filter((issue) => issue.code === "CONTENT_SLUG_DUPLICATE"),
    ).toEqual([
      {
        code: "CONTENT_SLUG_DUPLICATE",
        file: path.join(root, "articles/duplicate-example/meta.json"),
        path: "slug",
        message: 'Content slug "article:example" is duplicated',
      },
      {
        code: "CONTENT_SLUG_DUPLICATE",
        file: path.join(root, "articles/example/meta.json"),
        path: "slug",
        message: 'Content slug "article:example" is duplicated',
      },
    ]);
  });

  it("continues duplicate and relation checks after malformed registry JSON", async () => {
    const root = await writeContentFixture({
      entries: malformedRegistryAggregateEntries,
    });
    await writeFile(path.join(root, "tags.json"), "{ malformed-json\n");
    const issues = await loadIssues(root);

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "CONTENT_SCHEMA_INVALID",
          file: path.join(root, "tags.json"),
          path: "tags",
        }),
        expect.objectContaining({
          code: "CONTENT_ID_DUPLICATE",
          path: "id",
        }),
        expect.objectContaining({
          code: "CONTENT_RELATION_MISSING",
          path: expect.stringMatching(/^relatedIds\.\d+$/),
        }),
      ]),
    );
  });

  it("continues global checks when another metadata field is invalid", async () => {
    const root = await writeContentFixture({
      entries: invalidFieldAggregateEntries,
    });
    await expect(
      loadContentRepository({ root, definitions }),
    ).rejects.toMatchObject({
      issues: expect.arrayContaining([
        expect.objectContaining({ code: "CONTENT_SCHEMA_INVALID" }),
        expect.objectContaining({ code: "CONTENT_TAG_UNKNOWN" }),
      ]),
    });
  });

  it("retains unique valid tag candidates after array refinement failure", async () => {
    const root = await writeContentFixture({
      entries: duplicateUnknownTagEntries,
    });
    const metaFile = path.join(root, "articles/example/meta.json");
    const issues = await loadIssues(root);

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "CONTENT_SCHEMA_INVALID",
          file: metaFile,
          path: "tags",
        }),
        {
          code: "CONTENT_TAG_UNKNOWN",
          file: metaFile,
          path: "tags.0",
          message: 'Unknown tag "unknown-tag"',
        },
      ]),
    );
    expect(
      issues.filter((issue) => issue.code === "CONTENT_TAG_UNKNOWN"),
    ).toHaveLength(1);
  });

  it("retains unique valid relation candidates after array refinement failure", async () => {
    const root = await writeContentFixture({
      entries: duplicateInvalidRelationEntries,
    });
    const metaFile = path.join(root, "articles/example/meta.json");
    const issues = await loadIssues(root);

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "CONTENT_SCHEMA_INVALID",
          file: metaFile,
          path: "relatedIds",
        }),
        {
          code: "CONTENT_RELATION_SELF",
          file: metaFile,
          path: "relatedIds.0",
          message: 'Content entry "article:example" must not relate to itself',
        },
        {
          code: "CONTENT_RELATION_MISSING",
          file: metaFile,
          path: "relatedIds.2",
          message: 'Related content "research:missing" does not exist',
        },
        {
          code: "CONTENT_RELATION_NOT_PUBLIC",
          file: metaFile,
          path: "relatedIds.4",
          message:
            'Public content "article:example" must not reference draft content "research:example"',
        },
      ]),
    );
    for (const code of [
      "CONTENT_RELATION_SELF",
      "CONTENT_RELATION_MISSING",
      "CONTENT_RELATION_NOT_PUBLIC",
    ] as const) {
      expect(issues.filter((issue) => issue.code === code)).toHaveLength(1);
    }
  });

  it("uses valid tag registry siblings when another registry item is invalid", async () => {
    const root = await writeContentFixture({
      tags: [validTag, invalidTag],
    });
    const issues = await loadIssues(root);

    expect(issues).toEqual([
      expect.objectContaining({
        code: "CONTENT_SCHEMA_INVALID",
        file: path.join(root, "tags.json"),
        path: "1.id",
      }),
    ]);
  });

  it("uses valid reservation registry siblings when another registry item is invalid", async () => {
    const root = await writeContentFixture({
      reservations: [validExampleReservation, invalidReservation],
    });
    const issues = await loadIssues(root);
    const registryFile = path.join(root, "reserved-ids.json");
    const metaFile = path.join(root, "products/example/meta.json");

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "CONTENT_SCHEMA_INVALID",
          file: registryFile,
          path: "1.id",
        }),
        {
          code: "CONTENT_RESERVED_CONFLICT",
          file: metaFile,
          path: "id",
          message: 'Content id "product:example" is reserved',
        },
        {
          code: "CONTENT_RESERVED_CONFLICT",
          file: metaFile,
          path: "slug",
          message: 'Content slug "product:example" is reserved',
        },
      ]),
    );
    expect(
      issues.filter((issue) => issue.code === "CONTENT_RESERVED_CONFLICT"),
    ).toHaveLength(2);
  });

  it("skips dependent checks when registry top-level shapes are unusable", async () => {
    const root = await writeContentFixture({
      tags: { invalid: true },
      reservations: { invalid: true },
    });
    const issues = await loadIssues(root);

    expect(issues).toEqual([
      expect.objectContaining({
        code: "CONTENT_SCHEMA_INVALID",
        file: path.join(root, "reserved-ids.json"),
        path: "reservations",
      }),
      expect.objectContaining({
        code: "CONTENT_SCHEMA_INVALID",
        file: path.join(root, "tags.json"),
        path: "tags",
      }),
    ]);
  });

  it.each([
    ["self relation", selfRelationEntries, "CONTENT_RELATION_SELF"],
    ["missing relation", missingRelationEntries, "CONTENT_RELATION_MISSING"],
    [
      "public-to-draft relation",
      publicToDraftEntries,
      "CONTENT_RELATION_NOT_PUBLIC",
    ],
    ["reserved id", reservedConflictEntries, "CONTENT_RESERVED_CONFLICT"],
    [
      "updated before created",
      reversedDateEntries,
      "CONTENT_DATE_ORDER_INVALID",
    ],
  ] as const)("rejects %s", async (_, entries, code) => {
    await expectCode(await writeContentFixture({ entries }), code);
  });
});

it("loads the checked-in content and excludes the complete bilingual draft", async () => {
  const repository = await getProjectContentRepository();
  expect(repository.all).toHaveLength(4);
  expect(repository.publicEntries).toHaveLength(3);
  expect(getAllContent(repository, "zh")).toHaveLength(3);
  expect(
    getContentBySlug(repository, "article", "draft-validation-notes", "zh"),
  ).toBeNull();
  expect(getStaticContentParams(repository)).toHaveLength(6);
});

it("projects locale-specific fields and ranks public related content", async () => {
  const repository = await getProjectContentRepository();
  const article = getContentBySlug(
    repository,
    "article",
    "validated-content-graph",
    "en",
  );
  expect(article?.frontmatter.title).toBe("Building a Validated Content Graph");
  expect(article?.href).toBe("/en/engineering/validated-content-graph");
  expect(
    getRelatedContent(repository, article!.meta.id, "en").map(
      (entry) => entry.meta.id,
    ),
  ).toEqual([
    "product:bilingual-content-platform",
    "research:retrieval-quality-evaluation",
  ]);
});
