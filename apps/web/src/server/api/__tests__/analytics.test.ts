import { describe, expect, it } from "bun:test";
import { TOOLS_CATALOG } from "@yotools/shared";
import {
  parseUpstashHashesToSnapshot,
  validateUsagePayload,
} from "../analytics/upstash";

describe("analytics validation and Upstash parsing", () => {
  it("validates analytics payloads against TOOLS_CATALOG and clamps bounds", () => {
    expect(validateUsagePayload({ toolId: "unknown-tool" }, TOOLS_CATALOG).ok).toBe(
      false
    );
    expect(validateUsagePayload("bad-payload", TOOLS_CATALOG).ok).toBe(false);

    const valid = validateUsagePayload(
      {
        toolId: "pdf-toolkit",
        itemsProcessed: 9999,
        bytesSaved: -50,
        feature: "pdf:merge",
        hour: 21,
      },
      TOOLS_CATALOG
    );
    expect(valid).toEqual({
      ok: true,
      data: {
        toolId: "pdf-toolkit",
        itemsProcessed: 500,
        bytesSaved: 0,
        feature: "pdf:merge",
        hour: 21,
      },
    });
  });

  it("parses Upstash HGETALL array responses into UsageAnalyticsSnapshot", () => {
    const snapshot = parseUpstashHashesToSnapshot(
      [
        "qr-link-studio:count",
        "12",
        "image-optimizer:bytes",
        "1048576",
      ],
      ["2026-12-06", "17"],
      ["platform:tiktok", "9"],
      ["21", "11"]
    );

    expect(snapshot.tools["qr-link-studio"]?.count).toBe(12);
    expect(snapshot.tools["image-optimizer"]?.bytesSaved).toBe(1048576);
    expect(snapshot.daily["2026-12-06"]).toBe(17);
    expect(snapshot.features["platform:tiktok"]).toBe(9);
    expect(snapshot.hours["21"]).toBe(11);
  });
});
