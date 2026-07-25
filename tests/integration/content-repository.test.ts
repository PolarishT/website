import { describe, expect, it } from "vitest";
import { articleContentDefinition } from "@/features/engineering";
import { productContentDefinition } from "@/features/products";
import { researchContentDefinition } from "@/features/research";
import { ContentValidationError } from "@/lib/content/errors";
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
const invalidFieldAggregateEntries = mutate((entries) => {
  entries[0].meta.createdAt = "not-a-date";
  entries[0].meta.tags = ["unknown-tag"];
});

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
