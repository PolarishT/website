import { expect, test } from "@playwright/test";

const journeys = [
  {
    locale: "zh",
    entry: "进入中文站",
    home: "让判断形成系统。",
    tracks: [
      ["探索工程", "工程", "构建可校验的内容关系图"],
      ["探索研究", "研究", "检索质量评估方法"],
      ["探索产品", "产品", "双语内容平台参考实现"],
    ],
  },
  {
    locale: "en",
    entry: "Enter English Site",
    home: "Turn judgment into systems.",
    tracks: [
      [
        "Explore Engineering",
        "Engineering",
        "Building a Validated Content Graph",
      ],
      ["Explore Research", "Research", "Evaluating Retrieval Quality"],
      ["Explore Products", "Products", "Bilingual Content Platform Reference"],
    ],
  },
] as const;

for (const journey of journeys) {
  for (const [trackAction, listingTitle, detailTitle] of journey.tracks) {
    test(`${journey.locale} Landing to ${listingTitle} detail uses three interactions`, async ({
      page,
    }) => {
      await page.goto("/");
      await page.getByRole("link", { name: journey.entry }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: journey.home }),
      ).toBeVisible();
      await page.getByRole("link", { name: trackAction }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: listingTitle }),
      ).toBeVisible();
      await page.getByRole("link", { name: detailTitle }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: detailTitle }),
      ).toBeVisible();
    });
  }
}

test("language switch preserves a detail path", async ({ page }) => {
  await page.goto("/zh-CN/research/retrieval-quality-evaluation");
  await page.getByRole("link", { name: "Switch to English" }).click();
  await expect(page).toHaveURL("/en/research/retrieval-quality-evaluation");
  await expect(
    page.getByRole("heading", { name: "Evaluating Retrieval Quality" }),
  ).toBeVisible();
});
