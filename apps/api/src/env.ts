const DEFAULT_PORT = 3001;
const DEFAULT_HOSTNAME = "0.0.0.0";
const DEFAULT_WEB_ORIGIN = "http://localhost:3000";

export function getPort(): number {
  const parsed = Number(process.env.PORT ?? DEFAULT_PORT);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65535
    ? parsed
    : DEFAULT_PORT;
}

export function getHostname(): string {
  return process.env.HOSTNAME?.trim() || DEFAULT_HOSTNAME;
}

export function getWebOrigin(): string {
  const origin = process.env.WEB_ORIGIN?.trim() || DEFAULT_WEB_ORIGIN;
  return origin.replace(/\/+$/, "");
}
