import { ContentValidationError } from "./errors";

type SiteEnvironment = Partial<
  Pick<NodeJS.ProcessEnv, "NEXT_PUBLIC_SITE_URL" | "VERCEL_ENV">
>;

export function getSiteUrl(
  environment: SiteEnvironment = {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    VERCEL_ENV: process.env.VERCEL_ENV,
  },
): URL {
  const raw = environment.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throwSiteUrl(raw, "Site URL must be absolute");
  }
  if (
    !/^https?:\/\/[^/?#]+\/?$/i.test(raw) ||
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    !url.hostname ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throwSiteUrl(raw, "Site URL must be an HTTP(S) origin");
  }
  if (environment.VERCEL_ENV === "production" && url.protocol !== "https:") {
    throwSiteUrl(raw, "Vercel production site URL must use HTTPS");
  }
  return url;
}

function throwSiteUrl(value: string, message: string): never {
  throw new ContentValidationError([
    {
      code: "SITE_URL_INVALID",
      file: "environment",
      path: "NEXT_PUBLIC_SITE_URL",
      message: `${message}: ${value}`,
    },
  ]);
}
