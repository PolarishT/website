import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import { randomUUID } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const contentRoot = path.join(process.cwd(), "content");
const publicDetailPaths = [
  ["articles", "engineering"],
  ["research", "research"],
  ["products", "products"],
].flatMap(([directory, route]) =>
  readdirSync(path.join(contentRoot, directory), {
    withFileTypes: true,
  }).flatMap((entry) => {
    if (!entry.isDirectory()) return [];
    const meta = JSON.parse(
      readFileSync(
        path.join(contentRoot, directory, entry.name, "meta.json"),
        "utf8",
      ),
    ) as { slug?: unknown; status?: unknown };
    if (meta.status === "draft") return [];
    if (typeof meta.slug !== "string") {
      throw new Error(
        `Content route manifest requires a string slug: ${directory}/${entry.name}/meta.json`,
      );
    }
    return [`/zh-CN/${route}/${meta.slug}`, `/en/${route}/${meta.slug}`];
  }),
);
const internalFallbackToken = randomUUID();

const nextConfig: NextConfig = {
  env: {
    POLARIS_INTERNAL_FALLBACK_TOKEN: internalFallbackToken,
    POLARIS_PUBLIC_DETAIL_PATHS: JSON.stringify(publicDetailPaths),
  },
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  experimental: {
    globalNotFound: true,
  },
};

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: ["remark-frontmatter"],
  },
});

export default withMDX(nextConfig);
