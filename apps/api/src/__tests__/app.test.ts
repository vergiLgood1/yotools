import { describe, expect, it } from "bun:test";
import { createApiHandler } from "../app";

const handler = createApiHandler({ webOrigin: "https://app.test" });

const UPSTASH_ENV_KEYS = [
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "KV_REST_API_URL",
  "KV_REST_API_TOKEN",
] as const;

function clearUpstashEnv(): () => void {
  const previous = new Map<string, string | undefined>();
  for (const key of UPSTASH_ENV_KEYS) {
    previous.set(key, process.env[key]);
    delete process.env[key];
  }
  return () => {
    for (const key of UPSTASH_ENV_KEYS) {
      const value = previous.get(key);
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  };
}

function postJson(path: string, body: string): Promise<Response> {
  return handler(
    new Request(`https://api.test${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    })
  );
}

describe("API handler", () => {
  it("responds to health checks", async () => {
    const res = await handler(new Request("https://api.test/health"));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(await res.json()).toEqual({ ok: true });
  });

  it("returns JSON 404 for unknown paths", async () => {
    const res = await handler(new Request("https://api.test/missing"));
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toContain("application/json");
    const body = (await res.json()) as { error?: unknown };
    expect(typeof body.error).toBe("string");
  });

  it("returns JSON 405 with Allow for wrong methods", async () => {
    const res = await handler(
      new Request("https://api.test/api/analytics", { method: "PUT" })
    );
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("GET, POST");
    const body = (await res.json()) as { error?: unknown };
    expect(typeof body.error).toBe("string");
  });

  it("reflects only the exact configured web origin on preflight", async () => {
    const allowed = await handler(
      new Request("https://api.test/api/analytics", {
        method: "OPTIONS",
        headers: { Origin: "https://app.test" },
      })
    );
    expect(allowed.status).toBe(204);
    expect(allowed.headers.get("access-control-allow-origin")).toBe(
      "https://app.test"
    );

    const rejected = await handler(
      new Request("https://api.test/api/analytics", {
        method: "OPTIONS",
        headers: { Origin: "https://evil.test" },
      })
    );
    expect(rejected.status).toBe(204);
    expect(rejected.headers.get("access-control-allow-origin")).toBeNull();
    expect(rejected.headers.get("access-control-allow-origin")).not.toBe("*");
  });

  it("validates extract payloads", async () => {
    const malformed = await postJson("/api/extract", "{");
    expect(malformed.status).toBe(400);
    expect(malformed.headers.get("content-type")).toContain("application/json");

    const missingUrl = await postJson("/api/extract", "{}");
    expect(missingUrl.status).toBe(400);
    const body = (await missingUrl.json()) as { error?: unknown };
    expect(typeof body.error).toBe("string");
  });

  it("validates analytics payloads", async () => {
    const malformed = await postJson("/api/analytics", "{");
    expect(malformed.status).toBe(400);

    const unknownTool = await postJson(
      "/api/analytics",
      JSON.stringify({ toolId: "unknown-tool" })
    );
    expect(unknownTool.status).toBe(400);
  });

  it("rejects missing and private URLs on download and thumbnail routes", async () => {
    for (const path of ["/api/download", "/api/thumbnail"]) {
      const missing = await handler(new Request(`https://api.test${path}`));
      expect(missing.status).toBe(400);
      expect(missing.headers.get("content-type")).toContain("application/json");

      const privateUrl = await handler(
        new Request(
          `https://api.test${path}?url=${encodeURIComponent("http://127.0.0.1/x")}`
        )
      );
      expect(privateUrl.status).toBe(403);
      expect(privateUrl.headers.get("content-type")).toContain("application/json");
    }
  });

  it("records analytics locally when Upstash is not configured", async () => {
    const restore = clearUpstashEnv();
    try {
      const res = await postJson(
        "/api/analytics",
        JSON.stringify({ toolId: "pdf-toolkit" })
      );
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({
        ok: true,
        mode: "local",
        configured: false,
      });
    } finally {
      restore();
    }
  });
});
