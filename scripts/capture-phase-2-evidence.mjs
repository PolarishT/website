import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import process from "node:process";
import { chromium } from "@playwright/test";

async function availableEphemeralPort() {
  return new Promise((resolve, reject) => {
    const reservation = createServer();

    reservation.once("error", reject);
    reservation.listen(0, "127.0.0.1", () => {
      const address = reservation.address();
      if (!address || typeof address === "string") {
        reservation.close();
        reject(new Error("Could not reserve an ephemeral TCP port"));
        return;
      }

      reservation.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(address.port);
      });
    });
  });
}

const port = await availableEphemeralPort();
const baseURL = `http://127.0.0.1:${port}`;
const visualDirectory = "docs/visual-evidence/phase-2";
const performanceDirectory = "docs/performance";
const approvedHeadings = {
  "/": "把复杂想法，做成可用系统。",
  "/design-system": "设计系统检查页",
};

const server = spawn("pnpm", ["start"], {
  stdio: "inherit",
  env: { ...process.env, PORT: String(port) },
});

let serverSpawnError;
let serverCloseDetails;
let serverCloseObserved = false;
let resolveServerClose;
const serverClosed = new Promise((resolve) => {
  resolveServerClose = resolve;
});

server.once("error", (error) => {
  serverSpawnError = error;
});
server.once("close", (code, signal) => {
  serverCloseDetails = { code, signal };
  serverCloseObserved = true;
  resolveServerClose();
});

function serverFailure(timing = "before becoming ready") {
  if (serverSpawnError) {
    return `Production server failed to spawn: ${serverSpawnError.message}`;
  }

  if (
    serverCloseObserved ||
    server.exitCode !== null ||
    server.signalCode !== null
  ) {
    const { code, signal } = serverCloseDetails ?? {
      code: server.exitCode,
      signal: server.signalCode,
    };
    return `Production server exited ${timing} (code: ${code}, signal: ${signal})`;
  }

  return undefined;
}

function assertServerRunning(timing) {
  const failure = serverFailure(timing);
  if (failure) throw new Error(failure);
}

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    assertServerRunning("before becoming ready");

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

async function loadApprovedRoute(page, path) {
  const expectedHeading = approvedHeadings[path];
  await page.goto(`${baseURL}${path === "/" ? "" : path}`, {
    waitUntil: "networkidle",
  });
  const heading = page.getByRole("heading", {
    level: 1,
    name: expectedHeading,
    exact: true,
  });
  await heading.waitFor({ state: "visible" });
  if ((await heading.count()) !== 1) {
    throw new Error(
      `Expected exactly one approved h1 "${expectedHeading}" at ${path}`,
    );
  }
}

async function waitForServerClose(timeoutMilliseconds) {
  let timeout;
  const closed = await Promise.race([
    serverClosed.then(() => true),
    new Promise((resolve) => {
      timeout = setTimeout(() => resolve(false), timeoutMilliseconds);
    }),
  ]);
  clearTimeout(timeout);
  return closed;
}

async function stopServer() {
  if (serverCloseObserved || serverSpawnError) return;

  if (server.exitCode === null && server.signalCode === null) {
    server.kill("SIGTERM");
  }
  if (await waitForServerClose(5000)) return;

  server.kill("SIGKILL");
  if (await waitForServerClose(5000)) return;

  throw new Error(`Production server did not stop within 10000ms`);
}

let browser;

try {
  await waitForServer();
  await new Promise((resolve) => setImmediate(resolve));
  assertServerRunning("immediately after becoming ready");
  await mkdir(visualDirectory, { recursive: true });
  await mkdir(performanceDirectory, { recursive: true });

  await Promise.race([
    (async () => {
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
            if (!entry.hadRecentInput)
              window.__phase2Metrics.cls += entry.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__phase2Metrics.tbt += Math.max(0, entry.duration - 50);
          }
        }).observe({ type: "longtask", buffered: true });
      });

      await loadApprovedRoute(desktop, "/");
      await desktop.screenshot({
        path: `${visualDirectory}/home-desktop.png`,
        fullPage: true,
      });
      await loadApprovedRoute(desktop, "/design-system");
      await desktop.screenshot({
        path: `${visualDirectory}/design-system-desktop.png`,
        fullPage: true,
      });
      await loadApprovedRoute(desktop, "/");
      await desktop.waitForTimeout(1000);
      const metrics = await desktop.evaluate(() => window.__phase2Metrics);

      const mobile = await browser.newPage({
        viewport: { width: 390, height: 844 },
      });
      await loadApprovedRoute(mobile, "/");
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
    })(),
    serverClosed.then(() => {
      throw new Error(
        serverFailure("after becoming ready") ??
          "Production server exited after becoming ready",
      );
    }),
  ]);
} finally {
  try {
    await browser?.close();
  } finally {
    await stopServer();
  }
}
