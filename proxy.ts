import { NextResponse, type NextRequest } from "next/server";
import { classifyLocalePath } from "@/lib/i18n/proxy-routing";

function configuredPublicPaths() {
  try {
    const value = JSON.parse(process.env.POLARIS_PUBLIC_DETAIL_PATHS ?? "[]");
    return new Set<string>(
      Array.isArray(value)
        ? value.filter((item): item is string => typeof item === "string")
        : [],
    );
  } catch {
    return new Set<string>();
  }
}

const publicDetailPaths = configuredPublicPaths();
const internalFallbackHeader = "x-polaris-internal-fallback";
const internalFallbackToken = process.env.POLARIS_INTERNAL_FALLBACK_TOKEN;
const internalFallbackPaths = new Set([
  "/locale-fallback/en",
  "/locale-fallback/zh",
  "/global-fallback",
]);

function internalUrl(request: NextRequest, pathname: string) {
  const fallbackPort = request.nextUrl.port || process.env.PORT || "3000";
  const origin = new URL(
    process.env.POLARIS_INTERNAL_ORIGIN ?? `http://127.0.0.1:${fallbackPort}`,
  );
  if (
    origin.protocol !== "http:" ||
    origin.hostname !== "127.0.0.1" ||
    origin.username ||
    origin.password ||
    origin.pathname !== "/" ||
    origin.search ||
    origin.hash
  ) {
    throw new Error("POLARIS_INTERNAL_ORIGIN must be an HTTP loopback origin.");
  }
  return new URL(pathname, origin);
}

function fallbackRewrite(request: NextRequest, pathname: string) {
  if (!internalFallbackToken) {
    throw new Error("Missing internal fallback token.");
  }
  const headers = new Headers(request.headers);
  headers.set(internalFallbackHeader, internalFallbackToken);
  return NextResponse.rewrite(internalUrl(request, pathname), {
    status: 404,
    request: { headers },
  });
}

export function proxy(request: NextRequest) {
  if (
    internalFallbackToken &&
    request.headers.get(internalFallbackHeader) === internalFallbackToken &&
    internalFallbackPaths.has(request.nextUrl.pathname)
  ) {
    return NextResponse.next({ status: 404 });
  }

  const action = classifyLocalePath(
    request.nextUrl.pathname,
    publicDetailPaths,
  );
  if (action.kind === "next") return NextResponse.next();

  if (action.kind === "localized-not-found") {
    return fallbackRewrite(request, `/locale-fallback/${action.locale}`);
  }

  return fallbackRewrite(request, "/global-fallback");
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
