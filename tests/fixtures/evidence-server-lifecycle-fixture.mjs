import { spawn } from "node:child_process";
import { createServer } from "node:net";

const [mode, port] = process.argv.slice(2);

if (mode === "descendant") {
  process.on("SIGTERM", () => {});
  process.stdout.write("descendant-ready\n");
  setInterval(() => {}, 1000);
} else {
  const descendant = spawn(process.execPath, [process.argv[1], "descendant"], {
    stdio: ["ignore", "pipe", "ignore"],
  });
  const server = createServer();

  function stop() {
    server.close(() => process.exit(0));
  }

  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);
  descendant.stdout.once("data", () => {
    server.listen(Number(port), "127.0.0.1", () => {
      process.stdout.write(`ready:${descendant.pid}\n`);
    });
  });
}
