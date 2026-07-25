import { describe, expect, it } from "vitest";
import { getSelectedHomeContent } from "@/features/home";
import { createContentRepositoryFixture } from "@/tests/fixtures/content-fixture";

describe("Home selection", () => {
  it("selects at most one newest public entry from every track", () => {
    const repository = createContentRepositoryFixture();
    const selected = getSelectedHomeContent(repository, "en");

    expect(selected.engineering?.kind).toBe("article");
    expect(selected.research?.kind).toBe("research");
    expect(selected.products?.kind).toBe("product");
    expect(
      Object.values(selected).filter((entry) => entry !== null),
    ).toHaveLength(3);
  });

  it("selects the newest public entry and returns null for absent tracks", () => {
    const fixture = createContentRepositoryFixture();
    const source = fixture.publicEntries.find(
      (entry) => entry.kind === "article",
    );
    expect(source).toBeDefined();
    if (!source) return;

    const older = {
      ...source,
      meta: {
        ...source.meta,
        id: "article:older",
        slug: "older",
        updatedAt: "2026-07-23",
      },
    };
    const newest = {
      ...source,
      meta: {
        ...source.meta,
        id: "article:newest",
        slug: "newest",
        updatedAt: "2026-07-26",
      },
    };
    const newerDraft = {
      ...source,
      meta: {
        ...source.meta,
        id: "article:newer-draft",
        slug: "newer-draft",
        status: "draft" as const,
        updatedAt: "2026-07-27",
      },
    };
    const repository = {
      ...fixture,
      all: [newerDraft, newest, older],
      publicEntries: [newest, older],
      byId: new Map(
        [newerDraft, newest, older].map((entry) => [entry.meta.id, entry]),
      ),
    };

    expect(getSelectedHomeContent(repository, "en")).toMatchObject({
      engineering: { meta: { id: "article:newest" } },
      research: null,
      products: null,
    });
  });
});
