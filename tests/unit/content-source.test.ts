import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ContentValidationError,
  formatContentIssues,
  type ContentIssue,
} from "@/lib/content/errors";
import { parseLocaleSource } from "@/lib/content/parse-source";

async function sourceFile(source: string) {
  const directory = await mkdtemp(path.join(tmpdir(), "content-source-"));
  const file = path.join(directory, "zh.mdx");
  await writeFile(file, source);
  return file;
}

const valid = `---
title: 标题
description: 摘要
seo:
  title: SEO 标题
  description: SEO 摘要
---

## 正文

这是仓库内的示例正文。
`;

describe("localized MDX source", () => {
  it("parses valid frontmatter and body", async () => {
    const result = await parseLocaleSource(await sourceFile(valid), "zh");
    expect(result.issues).toEqual([]);
    expect(result.source?.frontmatter.title).toBe("标题");
    expect(result.source?.body).toContain("# 正文");
  });

  it.each([
    ["import", `${valid}\nimport Widget from "./Widget"\n`],
    ["export", `${valid}\nexport const secret = "value"\n`],
    ["expression", `${valid}\n{process.env.SECRET}\n`],
    ["script", `${valid}\n<script>alert("x")</script>\n`],
    ["style element", `${valid}\n<style>{\`body {}\`}</style>\n`],
    ["iframe", `${valid}\n<iframe src="/embed" />\n`],
    [
      "event handler",
      `${valid}\n<button onClick={() => alert("x")}>x</button>\n`,
    ],
    [
      "dangerouslySetInnerHTML",
      `${valid}\n<div dangerouslySetInnerHTML={{ __html: "x" }} />\n`,
    ],
    ["style attribute", `${valid}\n<div style="color: red">x</div>\n`],
    [
      "uppercase style attribute",
      `${valid}\n<div STYLE="color: red">x</div>\n`,
    ],
    ["className", `${valid}\n<div className="callout">x</div>\n`],
    ["unregistered JSX", `${valid}\n<Widget />\n`],
    ["insecure link", `${valid}\n[bad](http://example.com)\n`],
    ["protocol-relative link", `${valid}\n[bad](//example.com)\n`],
    ["backslash-normalized link", `${valid}\n[bad](/\\\\example.com)\n`],
    [
      "control-character-normalized link",
      `${valid}\n<a href="/&#x09;/example.com">bad</a>\n`,
    ],
    [
      "insecure reference link",
      `${valid}\n[bad][external]\n\n[external]: http://example.com\n`,
    ],
    [
      "insecure first duplicate reference link",
      `${valid}\n[bad][target]\n\n[target]: http://example.com\n[target]: /safe\n`,
    ],
    ["non-local image", `${valid}\n![bad](https://example.com/image.png)\n`],
    ["protocol-relative image", `${valid}\n![bad](//example.com/image.png)\n`],
    [
      "external image srcSet",
      `${valid}\n<img src="/images/local.png" srcSet="http://example.com/image.png 2x" />\n`,
    ],
    ["bare image srcSet", `${valid}\n<img src="/images/local.png" srcSet />\n`],
    [
      "non-local reference image",
      `${valid}\n![bad][external]\n\n[external]: https://example.com/image.png\n`,
    ],
    [
      "non-local first duplicate reference image",
      `${valid}\n![bad][target]\n\n[target]: https://example.com/image.png\n[target]: /images/safe.png\n`,
    ],
    [
      "link ping attribute",
      `${valid}\n<a href="/safe" ping="https://example.com/track">bad</a>\n`,
    ],
    ["bare link title", `${valid}\n<a href="/safe" title>bad</a>\n`],
    [
      "table background attribute",
      `${valid}\n<table background="https://example.com/image.png"><tbody><tr><td>x</td></tr></tbody></table>\n`,
    ],
    ["level-one heading", valid.replace("## 正文", "# 正文")],
    ["JSX level-one heading", `${valid}\n<h1>Another title</h1>\n`],
  ])("rejects %s", async (_, source) => {
    const result = await parseLocaleSource(await sourceFile(source), "zh");
    expect(result.issues.map((issue) => issue.code)).toContain(
      "CONTENT_MDX_POLICY",
    );
  });

  it("accepts HTTPS and local links plus root-relative images", async () => {
    const source = `${valid}
[secure](https://example.com)
[local](/engineering/example)
[fragment](#正文)
![local](/images/example.png)
<a href="https://example.com">secure</a>
<img src="/images/example.png" alt="local" />
<img src="/images/example.png" srcSet="/images/example.png 1x, /images/example@2x.png 2x" alt="local" />
`;
    const result = await parseLocaleSource(await sourceFile(source), "zh");
    expect(result.issues).toEqual([]);
    expect(result.source).toBeDefined();
  });

  it("accepts every explicitly supported JSX attribute", async () => {
    const source = `${valid}
<a href="/engineering/example" title="Example">link</a>
<details open><summary>Details</summary></details>
<img
  alt="Example"
  decoding="async"
  height="100"
  loading="lazy"
  src="/images/example.png"
  srcSet="/images/example.png 1x, /images/example@2x.png 2x"
  title="Example"
  width="100"
/>
<ol reversed start="2" type="A">
  <li value="2">Second</li>
</ol>
<table>
  <thead>
    <tr>
      <th abbr="Name" colSpan="1" headers="name" rowSpan="1" scope="col">Name</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td colSpan="1" headers="name" rowSpan="1">Example</td>
    </tr>
  </tbody>
</table>
`;
    const result = await parseLocaleSource(await sourceFile(source), "en");
    expect(result.issues).toEqual([]);
    expect(result.source?.locale).toBe("en");
  });

  it.each([
    [
      "link",
      `${valid}\n[safe][target]\n\n[target]: /safe\n[target]: http://example.com\n`,
    ],
    [
      "image",
      `${valid}\n![safe][target]\n\n[target]: /images/safe.png\n[target]: https://example.com/image.png\n`,
    ],
  ])("keeps the safe first duplicate %s definition", async (_, source) => {
    const result = await parseLocaleSource(await sourceFile(source), "en");
    expect(result.issues).toEqual([]);
    expect(result.source).toBeDefined();
  });

  it("reports invalid frontmatter without throwing", async () => {
    const result = await parseLocaleSource(
      await sourceFile(valid.replace("title: 标题", "title:")),
      "zh",
    );
    expect(result.source).toBeUndefined();
    expect(result.issues.map((issue) => issue.code)).toContain(
      "CONTENT_FRONTMATTER_INVALID",
    );
  });

  it("reports malformed frontmatter without throwing", async () => {
    const result = await parseLocaleSource(
      await sourceFile(valid.replace("title: 标题", "title: [")),
      "zh",
    );
    expect(result.source).toBeUndefined();
    expect(result.issues).toEqual([
      expect.objectContaining({ code: "CONTENT_FRONTMATTER_INVALID" }),
    ]);
  });

  it("aggregates empty-body and frontmatter issues", async () => {
    const result = await parseLocaleSource(
      await sourceFile(`---
title:
description: 摘要
seo:
  title: SEO 标题
  description: SEO 摘要
---
`),
      "zh",
    );
    expect(result.source).toBeUndefined();
    expect(result.issues.map((issue) => issue.code)).toEqual([
      "CONTENT_FRONTMATTER_INVALID",
      "CONTENT_BODY_EMPTY",
    ]);
  });

  it("reports invalid MDX without throwing", async () => {
    const result = await parseLocaleSource(
      await sourceFile(`${valid}\n<div>\n`),
      "zh",
    );
    expect(result.source).toBeUndefined();
    expect(result.issues.map((issue) => issue.code)).toContain(
      "CONTENT_MDX_INVALID",
    );
  });
});

describe("content diagnostics", () => {
  const issues: ContentIssue[] = [
    {
      code: "CONTENT_MDX_POLICY",
      file: "/content/z.mdx",
      path: "body",
      message: "second",
    },
    {
      code: "CONTENT_BODY_EMPTY",
      file: "/content/a.mdx",
      path: "body",
      message: "first",
    },
  ];

  it("formats issues in deterministic file, path, and code order", () => {
    expect(formatContentIssues(issues)).toBe(
      [
        "CONTENT_BODY_EMPTY",
        "/content/a.mdx",
        "body",
        "first",
        "",
        "CONTENT_MDX_POLICY",
        "/content/z.mdx",
        "body",
        "second",
      ].join("\n"),
    );
  });

  it("constructs a deterministic validation error", () => {
    const error = new ContentValidationError(issues);
    expect(error.name).toBe("ContentValidationError");
    expect(error.issues.map((issue) => issue.file)).toEqual([
      "/content/a.mdx",
      "/content/z.mdx",
    ]);
    expect(error.message).toContain(formatContentIssues(issues));
  });
});
