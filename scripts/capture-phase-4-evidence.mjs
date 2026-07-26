import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { createConnection, createServer } from "node:net";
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
const visualDirectory = "docs/visual-evidence/phase-4";
const performanceDirectory = "docs/performance";
const approvedRoutes = {
  "/": "把复杂想法，做成可用系统。",
  "/zh": "让判断形成系统。",
  "/en": "Turn judgment into systems.",
  "/zh/engineering": "工程",
  "/zh/research": "研究",
  "/zh/products": "产品",
  "/en/products/bilingual-content-platform":
    "Bilingual Content Platform Reference",
};
const captures = [
  ["/", "landing-desktop.png", { width: 1440, height: 1000 }],
  ["/", "landing-mobile.png", { width: 390, height: 844 }],
  ["/zh", "home-zh-desktop.png", { width: 1440, height: 1000 }],
  ["/en", "home-en-mobile.png", { width: 390, height: 844 }],
  ["/zh/engineering", "engineering-desktop.png", { width: 1440, height: 1000 }],
  ["/zh/research", "research-desktop.png", { width: 1440, height: 1000 }],
  ["/zh/products", "products-desktop.png", { width: 1440, height: 1000 }],
  [
    "/en/products/bilingual-content-platform",
    "detail-mobile.png",
    { width: 390, height: 844 },
  ],
];

const server = spawn("pnpm", ["start"], {
  detached: true,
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
  const expectedHeading = approvedRoutes[path];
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

function serverPortRefusesConnections(timeoutMilliseconds) {
  return new Promise((resolve, reject) => {
    const connection = createConnection({ host: "127.0.0.1", port });
    let settled = false;
    const timeout = setTimeout(() => {
      connection.destroy();
      fail(
        new Error(
          `Production server port ${port} did not respond to closure check`,
        ),
      );
    }, timeoutMilliseconds);

    function finish(result) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      resolve(result);
    }

    function fail(error) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      reject(error);
    }

    connection.once("connect", () => {
      connection.destroy();
      finish(false);
    });
    connection.once("error", (error) => {
      if (error.code === "ECONNREFUSED") {
        finish(true);
        return;
      }
      fail(error);
    });
  });
}

async function waitForServerPortToClose(timeoutMilliseconds) {
  const deadline = Date.now() + timeoutMilliseconds;

  while (true) {
    const remainingMilliseconds = deadline - Date.now();
    if (remainingMilliseconds <= 0) return false;
    if (
      await serverPortRefusesConnections(Math.min(500, remainingMilliseconds))
    ) {
      return true;
    }

    const pauseMilliseconds = Math.min(200, deadline - Date.now());
    if (pauseMilliseconds > 0) {
      await new Promise((resolve) => setTimeout(resolve, pauseMilliseconds));
    }
  }
}

function signalServerProcessGroup(signal) {
  if (!server.pid) {
    throw new Error("Production server has no process-group leader");
  }

  try {
    process.kill(-server.pid, signal);
  } catch (error) {
    if (error.code !== "ESRCH") throw error;
  }
}

async function serverStopped(timeoutMilliseconds) {
  const [parentClosed, portClosed] = await Promise.all([
    waitForServerClose(timeoutMilliseconds),
    waitForServerPortToClose(timeoutMilliseconds),
  ]);
  return parentClosed && portClosed;
}

async function stopServer() {
  if (serverSpawnError) return;

  signalServerProcessGroup("SIGTERM");
  if (await serverStopped(5000)) {
    console.log(`Verified production server closure at ${baseURL}`);
    return;
  }

  signalServerProcessGroup("SIGKILL");
  if (await serverStopped(5000)) {
    console.log(`Verified production server closure at ${baseURL}`);
    return;
  }

  throw new Error(
    "Production server process group did not stop and refuse connections within 10000ms",
  );
}

function installMetricsObserver(page) {
  return page.addInitScript(() => {
    window.__phase4Metrics = { cls: 0, lcp: 0, tbt: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__phase4Metrics.lcp = entry.startTime;
      }
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__phase4Metrics.cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__phase4Metrics.tbt += Math.max(0, entry.duration - 50);
      }
    }).observe({ type: "longtask", buffered: true });
  });
}

async function captureRoute(browser, [path, filename, viewport]) {
  const page = await browser.newPage({ viewport });
  await loadApprovedRoute(page, path);
  await page.screenshot({
    path: `${visualDirectory}/${filename}`,
    fullPage: true,
  });
  await page.close();
}

async function captureMeasuredRoute(browser, [path, filename, viewport]) {
  const page = await browser.newPage({ viewport });
  await installMetricsObserver(page);
  await loadApprovedRoute(page, path);
  await page.waitForTimeout(1000);
  await page.screenshot({
    path: `${visualDirectory}/${filename}`,
    fullPage: true,
  });
  const metrics = await page.evaluate(() => window.__phase4Metrics);
  await page.close();

  return {
    path,
    viewport,
    lcpMilliseconds: Number(metrics.lcp.toFixed(2)),
    cls: Number(metrics.cls.toFixed(4)),
    tbtMilliseconds: Number(metrics.tbt.toFixed(2)),
  };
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
      const measurements = [];

      for (const capture of captures) {
        if (
          capture[1] === "landing-desktop.png" ||
          capture[0] === "/en/products/bilingual-content-platform"
        ) {
          measurements.push(await captureMeasuredRoute(browser, capture));
        } else {
          await captureRoute(browser, capture);
        }
      }

      await writeFile(
        `${performanceDirectory}/phase-4-baseline.json`,
        `${JSON.stringify(
          {
            capturedAt: new Date().toISOString(),
            environment: {
              runtime: process.version,
              browser: await browser.version(),
              url: baseURL,
            },
            routes: measurements,
            note: "Local production Chrome estimates; record only, not a score gate.",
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
