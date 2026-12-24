import { createApiHandler } from "./app";
import { getHostname, getPort, getWebOrigin } from "./env";

const server = Bun.serve({
  port: getPort(),
  hostname: getHostname(),
  fetch: createApiHandler({ webOrigin: getWebOrigin() }),
});

console.log(`YoTools API listening on http://${server.hostname}:${server.port}`);
