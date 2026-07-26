import { createConnection } from "node:net";
import process from "node:process";

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export function processGroupGone(processGroupLeader) {
  if (!processGroupLeader) {
    throw new Error("Production server has no process-group leader");
  }

  try {
    process.kill(-processGroupLeader, 0);
    return false;
  } catch (error) {
    if (error.code === "ESRCH") return true;
    if (error.code === "EPERM") return false;
    throw error;
  }
}

export async function waitForProcessGroupGone(
  processGroupLeader,
  timeoutMilliseconds,
) {
  const deadline = Date.now() + timeoutMilliseconds;

  while (true) {
    if (processGroupGone(processGroupLeader)) return true;

    const pauseMilliseconds = Math.min(100, deadline - Date.now());
    if (pauseMilliseconds <= 0) return false;
    await delay(pauseMilliseconds);
  }
}

export async function waitForProcessClose(child, timeoutMilliseconds) {
  if (child.exitCode !== null || child.signalCode !== null) return true;

  return new Promise((resolve) => {
    let settled = false;
    const timeout = setTimeout(() => finish(false), timeoutMilliseconds);

    function finish(result) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      child.removeListener("close", onClose);
      resolve(result);
    }

    function onClose() {
      finish(true);
    }

    child.once("close", onClose);
  });
}

export function serverPortRefusesConnections({
  host,
  port,
  timeoutMilliseconds,
}) {
  return new Promise((resolve, reject) => {
    const connection = createConnection({ host, port });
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

export async function waitForServerPortToClose({
  host,
  port,
  timeoutMilliseconds,
}) {
  const deadline = Date.now() + timeoutMilliseconds;

  while (true) {
    const remainingMilliseconds = deadline - Date.now();
    if (remainingMilliseconds <= 0) return false;
    if (
      await serverPortRefusesConnections({
        host,
        port,
        timeoutMilliseconds: Math.min(500, remainingMilliseconds),
      })
    ) {
      return true;
    }

    const pauseMilliseconds = Math.min(200, deadline - Date.now());
    if (pauseMilliseconds > 0) await delay(pauseMilliseconds);
  }
}

export function signalProcessGroup(processGroupLeader, signal) {
  if (!processGroupLeader) {
    throw new Error("Production server has no process-group leader");
  }

  try {
    process.kill(-processGroupLeader, signal);
  } catch (error) {
    if (error.code !== "ESRCH") throw error;
  }
}

async function serverStopped({ child, host, port, timeoutMilliseconds }) {
  const [parentClosed, portClosed, groupGone] = await Promise.all([
    waitForProcessClose(child, timeoutMilliseconds),
    waitForServerPortToClose({ host, port, timeoutMilliseconds }),
    waitForProcessGroupGone(child.pid, timeoutMilliseconds),
  ]);
  return parentClosed && portClosed && groupGone;
}

export async function stopDetachedServer({
  child,
  host,
  port,
  gracefulTimeoutMilliseconds = 5000,
  forceTimeoutMilliseconds = 5000,
}) {
  signalProcessGroup(child.pid, "SIGTERM");
  if (
    await serverStopped({
      child,
      host,
      port,
      timeoutMilliseconds: gracefulTimeoutMilliseconds,
    })
  ) {
    return { escalatedToSigkill: false };
  }

  signalProcessGroup(child.pid, "SIGKILL");
  if (
    await serverStopped({
      child,
      host,
      port,
      timeoutMilliseconds: forceTimeoutMilliseconds,
    })
  ) {
    return { escalatedToSigkill: true };
  }

  throw new Error(
    "Production server process group did not stop and refuse connections within the bounded shutdown window",
  );
}
