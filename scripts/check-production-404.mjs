import { once } from "node:events";
import { request } from "node:http";
import { createServer } from "node:net";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

async function availablePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Could not allocate a production smoke-test port.");
  }
  server.close();
  await once(server, "close");
  return address.port;
}

async function waitUntilReady(origin, child) {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Production server exited with ${child.exitCode}.`);
    }
    try {
      const response = await fetch(origin);
      if (response.status < 500) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Production server did not become ready.");
}

async function requestWithHost(origin, pathname, host) {
  return new Promise((resolve, reject) => {
    const outgoing = request(
      new URL(pathname, origin),
      { headers: { host } },
      (response) => {
        response.setEncoding("utf8");
        let body = "";
        response.on("data", (chunk) => {
          body += chunk;
        });
        response.on("end", () => {
          resolve({ body, status: response.statusCode });
        });
      },
    );
    outgoing.on("error", reject);
    outgoing.end();
  });
}

const port = await availablePort();
const origin = `http://127.0.0.1:${port}`;
const child = spawn(
  "pnpm",
  ["start", "--hostname", "127.0.0.1", "--port", String(port)],
  {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1",
      POLARIS_INTERNAL_ORIGIN: origin,
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);

let output = "";
let browser;
child.stdout.setEncoding("utf8");
child.stderr.setEncoding("utf8");
child.stdout.on("data", (chunk) => {
  output += chunk;
});
child.stderr.on("data", (chunk) => {
  output += chunk;
});

try {
  await waitUntilReady(origin, child);
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const publicResponse = await page.goto(
    `${origin}/en/engineering/validated-content-graph`,
  );
  if (publicResponse?.status() !== 200) {
    throw new Error(
      `Public detail: expected 200, received ${publicResponse?.status()}.`,
    );
  }
  if ((await page.locator("html").getAttribute("lang")) !== "en") {
    throw new Error("Public detail did not retain the English document.");
  }
  for (const route of ["/en/unknown", "/en/engineering/not-a-real-slug"]) {
    const response = await page.goto(`${origin}${route}`);

    if (response?.status() !== 404) {
      throw new Error(
        `${route}: expected 404, received ${response?.status()}.\n${output}`,
      );
    }
    if ((await page.locator("html").getAttribute("lang")) !== "en") {
      throw new Error(`${route}: did not retain the English document.`);
    }
    if (
      !(await page
        .getByRole("heading", { name: "This page was not found" })
        .isVisible())
    ) {
      throw new Error(`${route}: did not render the English heading.`);
    }
    if (
      (await page
        .getByRole("link", { name: "Return to English Home" })
        .getAttribute("href")) !== "/en"
    ) {
      throw new Error(`${route}: did not retain English recovery.`);
    }
  }
  for (const route of [
    "/fr",
    "/fr/unknown",
    "/fr/engineering/validated-content-graph",
    "/locale-fallback/en",
    "/global-fallback",
  ]) {
    const response = await page.goto(`${origin}${route}`);

    if (response?.status() !== 404) {
      throw new Error(
        `${route}: expected 404, received ${response?.status()}.\n${output}`,
      );
    }
    if ((await page.locator("html").getAttribute("lang")) !== "zh-CN") {
      throw new Error(`${route}: did not use the global Chinese document.`);
    }
    if (
      !(await page
        .getByRole("heading", { name: "没有找到这个页面" })
        .isVisible())
    ) {
      throw new Error(`${route}: did not render the global 404 heading.`);
    }
    if (
      (await page
        .getByRole("link", { name: "返回首页" })
        .getAttribute("href")) !== "/"
    ) {
      throw new Error(`${route}: did not retain global recovery.`);
    }
  }
  const spoofedContext = await browser.newContext({
    javaScriptEnabled: false,
    extraHTTPHeaders: { "x-polaris-internal-fallback": "1" },
  });
  const spoofedPage = await spoofedContext.newPage();
  const spoofedResponse = await spoofedPage.goto(`${origin}/en/unknown`);
  if (spoofedResponse?.status() !== 404) {
    throw new Error(
      `Spoofed fallback marker: expected 404, received ${spoofedResponse?.status()}.`,
    );
  }
  if (
    !(await spoofedPage
      .getByRole("heading", { name: "This page was not found" })
      .isVisible())
  ) {
    throw new Error("Spoofed fallback marker bypassed locale classification.");
  }
  await spoofedContext.close();
  const spoofedHostResponse = await requestWithHost(
    origin,
    "/en/unknown",
    "127.0.0.1:9",
  );
  if (
    spoofedHostResponse.status !== 404 ||
    !spoofedHostResponse.body.includes("This page was not found")
  ) {
    throw new Error(
      `Untrusted Host changed fallback routing: received ${spoofedHostResponse.status}.\n${output}`,
    );
  }
  await new Promise((resolve) => setTimeout(resolve, 100));
  if (output.includes("NoFallbackError")) {
    throw new Error("Missing locale route logged Internal: NoFallbackError.");
  }
} finally {
  await browser?.close();
  if (child.exitCode === null) child.kill("SIGTERM");
  await Promise.race([
    once(child, "exit"),
    new Promise((resolve) => setTimeout(resolve, 2_000)),
  ]);
}
