// @vitest-environment node

import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import {
  processGroupGone,
  serverPortRefusesConnections,
  stopDetachedServer,
  waitForProcessGroupGone,
} from "@/scripts/evidence-server-lifecycle.mjs";

async function availableEphemeralPort() {
  return new Promise<number>((resolve, reject) => {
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
        if (error) reject(error);
        else resolve(address.port);
      });
    });
  });
}

async function waitForFixtureReady(child: ChildProcess) {
  return new Promise<void>((resolve, reject) => {
    let output = "";
    const timeout = setTimeout(
      () => finish(new Error(`Fixture did not become ready: ${output}`)),
      2000,
    );

    function finish(error?: Error) {
      clearTimeout(timeout);
      child.stdout?.removeListener("data", onData);
      child.removeListener("error", onError);
      child.removeListener("close", onClose);
      if (error) reject(error);
      else resolve();
    }

    function onData(chunk: Buffer) {
      output += chunk.toString();
      if (output.includes("ready:")) finish();
    }

    function onError(error: Error) {
      finish(error);
    }

    function onClose() {
      finish(new Error(`Fixture closed before becoming ready: ${output}`));
    }

    child.stdout?.on("data", onData);
    child.once("error", onError);
    child.once("close", onClose);
  });
}

async function killFixtureProcessGroup(child: ChildProcess) {
  if (!child.pid || processGroupGone(child.pid)) return;
  process.kill(-child.pid, "SIGKILL");
  await waitForProcessGroupGone(child.pid, 2000);
}

describe("Phase 4 evidence lifecycle", () => {
  it("escalates to SIGKILL when a non-listening descendant survives SIGTERM", async () => {
    const port = await availableEphemeralPort();
    const fixture = spawn(
      process.execPath,
      [
        path.join(
          process.cwd(),
          "tests/fixtures/evidence-server-lifecycle-fixture.mjs",
        ),
        "leader",
        String(port),
      ],
      { detached: true, stdio: ["ignore", "pipe", "pipe"] },
    );

    try {
      await waitForFixtureReady(fixture);

      const result = await stopDetachedServer({
        child: fixture,
        host: "127.0.0.1",
        port,
        gracefulTimeoutMilliseconds: 250,
        forceTimeoutMilliseconds: 1000,
      });

      expect(result.escalatedToSigkill).toBe(true);
      expect(processGroupGone(fixture.pid)).toBe(true);
      await expect(
        serverPortRefusesConnections({
          host: "127.0.0.1",
          port,
          timeoutMilliseconds: 250,
        }),
      ).resolves.toBe(true);
    } finally {
      await killFixtureProcessGroup(fixture);
    }
  }, 10000);
});
