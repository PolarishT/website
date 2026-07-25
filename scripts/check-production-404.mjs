import { once } from "node:events";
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

const port = await availablePort();
const origin = `http://127.0.0.1:${port}`;
const child = spawn("pnpm", ["start", "--port", String(port)], {
  cwd: process.cwd(),
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  stdio: ["ignore", "pipe", "pipe"],
});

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
  const page = await browser.newPage();
  for (const route of ["/en/unknown", "/en/engineering/not-a-real-slug"]) {
    const response = await page.goto(`${origin}${route}`);

    if (response?.status() !== 404) {
      throw new Error(
        `${route}: expected 404, received ${response?.status()}.`,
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
