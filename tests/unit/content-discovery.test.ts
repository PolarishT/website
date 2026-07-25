import { describe, expect, it } from "vitest";
import {
  buildListingHref,
  filterLocalizedEntries,
  getRelatedContent,
  getTagOptions,
  resolveListingFilters,
  type ContentKind,
  type ContentRepository,
  type ParsedContentEntry,
} from "@/lib/content";
import { createContentRepositoryFixture } from "@/tests/fixtures/content-fixture";

describe("content discovery", () => {
  const repository = createContentRepositoryFixture();

  function createRankingEntry({
    id,
    kind,
    tags,
    updatedAt,
    status = "published",
  }: {
    id: string;
    kind: ContentKind;
    tags: string[];
    updatedAt: string;
    status?: "published" | "draft";
  }): ParsedContentEntry {
    const template =
      repository.publicEntries.find((entry) => entry.kind === kind) ??
      repository.publicEntries[0];
    const entry = structuredClone(template);
    return {
      ...entry,
      kind,
      meta: {
        ...entry.meta,
        id,
        slug: id.replace(":", "-"),
        status,
        updatedAt,
        tags,
        relatedIds: [],
      },
    };
  }

  it("accepts registered tags and allowed stages while ignoring unknown input", () => {
    expect(
      resolveListingFilters(
        repository,
        { tag: "content-platform", stage: "active", unsafe: "value" },
        ["planned", "active", "paused", "completed"] as const,
      ),
    ).toEqual({ tag: "content-platform", stage: "active" });
    expect(
      resolveListingFilters(repository, { tag: "missing", stage: "unknown" }, [
        "active",
      ] as const),
    ).toEqual({});
  });

  it("localizes tag options and orders them by stable id", () => {
    const taggedRepository: ContentRepository = {
      ...repository,
      tags: new Map([
        ["retrieval", { zh: "检索", en: "Retrieval" }],
        ["architecture", { zh: "架构", en: "Architecture" }],
      ]),
    };

    expect(getTagOptions(taggedRepository, "zh")).toEqual([
      { id: "architecture", label: "架构" },
      { id: "retrieval", label: "检索" },
    ]);
    expect(getTagOptions(taggedRepository, "en")).toEqual([
      { id: "architecture", label: "Architecture" },
      { id: "retrieval", label: "Retrieval" },
    ]);
  });

  it("uses intersection filtering and stable filter URLs", () => {
    const filters = { tag: "content-platform", stage: "active" as const };
    const items = filterLocalizedEntries(
      repository.publicEntries.map((entry) => ({
        kind: entry.kind,
        meta: entry.meta,
        locale: "en" as const,
        frontmatter: entry.sources.en.frontmatter,
        body: entry.sources.en.body,
        href: `/en/research/${entry.meta.slug}`,
      })),
      filters,
    );
    expect(items.map((item) => item.meta.id)).toEqual(["research:example"]);
    expect(buildListingHref("/en/research", filters)).toBe(
      "/en/research?tag=content-platform&stage=active",
    );
  });

  it("ranks public related content by shared tags, domain, date, and stable id", () => {
    const source = createRankingEntry({
      id: "article:source",
      kind: "article",
      tags: ["shared-a", "shared-b"],
      updatedAt: "2026-01-01",
    });
    source.meta.relatedIds = ["research:explicit"];
    const candidates = [
      createRankingEntry({
        id: "product:stable-b",
        kind: "product",
        tags: ["shared-a"],
        updatedAt: "2026-05-01",
      }),
      createRankingEntry({
        id: "research:explicit",
        kind: "research",
        tags: ["shared-a"],
        updatedAt: "2026-07-01",
      }),
      createRankingEntry({
        id: "product:two-tags",
        kind: "product",
        tags: ["shared-a", "shared-b"],
        updatedAt: "2026-01-01",
      }),
      createRankingEntry({
        id: "product:stable-a",
        kind: "product",
        tags: ["shared-a"],
        updatedAt: "2026-05-01",
      }),
      createRankingEntry({
        id: "article:same-kind",
        kind: "article",
        tags: ["shared-a"],
        updatedAt: "2026-01-01",
      }),
      createRankingEntry({
        id: "product:newer",
        kind: "product",
        tags: ["shared-a"],
        updatedAt: "2026-06-01",
      }),
    ];
    const draft = createRankingEntry({
      id: "article:high-scoring-draft",
      kind: "article",
      tags: ["shared-a", "shared-b"],
      updatedAt: "2026-12-01",
      status: "draft",
    });
    const publicEntries = [source, ...candidates];
    const rankingRepository: ContentRepository = {
      ...repository,
      all: [...publicEntries, draft],
      publicEntries,
      byId: new Map(
        [...publicEntries, draft].map((entry) => [entry.meta.id, entry]),
      ),
    };

    expect(
      getRelatedContent(rankingRepository, source.meta.id, "en", 6).map(
        (entry) => entry.meta.id,
      ),
    ).toEqual([
      "product:two-tags",
      "article:same-kind",
      "research:explicit",
      "product:newer",
      "product:stable-a",
      "product:stable-b",
    ]);
    expect(
      getRelatedContent(rankingRepository, source.meta.id, "en", 2).map(
        (entry) => entry.meta.id,
      ),
    ).toEqual(["product:two-tags", "article:same-kind"]);
  });
});
