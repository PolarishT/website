import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import process from "node:process";
import { chromium } from "@playwright/test";

const port = 3102;
const baseURL = `http://127.0.0.1:${port}`;
const visualDirectory = "docs/visual-evidence/phase-2";
const performanceDirectory = "docs/performance";

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(baseURL);
      if (response.ok) return;
    } catch {
      // The production server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Production server did not become ready at ${baseURL}`);
}

const server = spawn("pnpm", ["start"], {
  stdio: "inherit",
  env: { ...process.env, PORT: String(port) },
});

let browser;

try {
  await waitForServer();
  await mkdir(visualDirectory, { recursive: true });
  await mkdir(performanceDirectory, { recursive: true });

  browser = await chromium.launch();
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  await desktop.addInitScript(() => {
    window.__phase2Metrics = { cls: 0, lcp: 0, tbt: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__phase2Metrics.lcp = entry.startTime;
      }
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__phase2Metrics.cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__phase2Metrics.tbt += Math.max(0, entry.duration - 50);
      }
    }).observe({ type: "longtask", buffered: true });
  });

  await desktop.goto(baseURL, { waitUntil: "networkidle" });
  await desktop.screenshot({
    path: `${visualDirectory}/home-desktop.png`,
    fullPage: true,
  });
  await desktop.goto(`${baseURL}/design-system`, { waitUntil: "networkidle" });
  await desktop.screenshot({
    path: `${visualDirectory}/design-system-desktop.png`,
    fullPage: true,
  });
  await desktop.goto(baseURL, { waitUntil: "networkidle" });
  await desktop.waitForTimeout(1000);
  const metrics = await desktop.evaluate(() => window.__phase2Metrics);

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  await mobile.goto(baseURL, { waitUntil: "networkidle" });
  await mobile.screenshot({
    path: `${visualDirectory}/home-mobile.png`,
    fullPage: true,
  });

  await writeFile(
    `${performanceDirectory}/phase-2-baseline.json`,
    `${JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        environment: {
          runtime: process.version,
          browser: await browser.version(),
          url: baseURL,
          viewport: { width: 1440, height: 1000 },
        },
        estimates: {
          lcpMilliseconds: Number(metrics.lcp.toFixed(2)),
          cls: Number(metrics.cls.toFixed(4)),
          tbtMilliseconds: Number(metrics.tbt.toFixed(2)),
        },
        note: "Local production Chrome baseline; record only, not a score gate.",
      },
      null,
      2,
    )}\n`,
  );
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
