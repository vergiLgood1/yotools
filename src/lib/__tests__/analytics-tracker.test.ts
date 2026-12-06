import { describe, expect, it } from "bun:test";
import {
  computeAnalyticsSummary,
  formatDateKey,
  type UsageAnalyticsSnapshot,
} from "../analytics-tracker";
import { TOOLS_CATALOG } from "../tools-catalog";
import {
  parseUpstashHashesToSnapshot,
  validateUsagePayload,
} from "../upstash-analytics";

describe("Analytics tracker & summary", () => {
  it("computes empty usage summary accurately from catalog", () => {
    const summary = computeAnalyticsSummary(
      TOOLS_CATALOG,
      { version: 1, tools: {}, daily: {} },
      new Date("2026-12-06T12:00:00.000Z")
    );

    expect(summary.totalUses).toBe(0);
    expect(summary.topTool).toBeNull();
    expect(summary.dailySeries).toHaveLength(7);
    expect(summary.catalogStats.totalTools).toBe(TOOLS_CATALOG.length);
    expect(summary.catalogStats.activeTools).toBe(TOOLS_CATALOG.length);
    expect(summary.catalogStats.browserOnlyPercent).toBeGreaterThan(80);
  });

  it("ranks top tools, computes share percentages, and maps 7-day series", () => {
    const refDate = new Date(2026, 11, 6, 12, 0, 0);
    const todayKey = formatDateKey(refDate);

    const snapshot: UsageAnalyticsSnapshot = {
      version: 1,
      tools: {
        "image-optimizer": {
          count: 6,
          itemsProcessed: 14,
          bytesSaved: 2_400_000,
          lastUsedAt: refDate.getTime(),
        },
        "qr-link-studio": {
          count: 4,
          itemsProcessed: 4,
          bytesSaved: 0,
          lastUsedAt: refDate.getTime() - 1000,
        },
      },
      daily: {
        [todayKey]: 10,
      },
    };

    const summary = computeAnalyticsSummary(TOOLS_CATALOG, snapshot, refDate);
    expect(summary.totalUses).toBe(10);
    expect(summary.totalItemsProcessed).toBe(18);
    expect(summary.totalBytesSaved).toBe(2_400_000);
    expect(summary.usedToolsCount).toBe(2);
    expect(summary.topTool?.id).toBe("image-optimizer");
    expect(summary.topTool?.sharePercent).toBe(60);
    expect(summary.topTools[1]?.id).toBe("qr-link-studio");
    expect(summary.topTools[1]?.sharePercent).toBe(40);
    expect(summary.dailySeries[6]?.count).toBe(10);
  });

  it("validates analytics payloads against TOOLS_CATALOG and clamps bounds", () => {
    expect(validateUsagePayload({ toolId: "unknown-tool" }, TOOLS_CATALOG).ok).toBe(
      false
    );
    expect(validateUsagePayload("bad-payload", TOOLS_CATALOG).ok).toBe(false);

    const valid = validateUsagePayload(
      { toolId: "pdf-toolkit", itemsProcessed: 9999, bytesSaved: -50 },
      TOOLS_CATALOG
    );
    expect(valid).toEqual({
      ok: true,
      data: { toolId: "pdf-toolkit", itemsProcessed: 500, bytesSaved: 0 },
    });
  });

  it("parses Upstash HGETALL array responses into UsageAnalyticsSnapshot", () => {
    const snapshot = parseUpstashHashesToSnapshot(
      [
        "qr-link-studio:count",
        "12",
        "qr-link-studio:items",
        "12",
        "image-optimizer:count",
        "5",
        "image-optimizer:bytes",
        "1048576",
      ],
      ["2026-12-06", "17"]
    );

    expect(snapshot.tools["qr-link-studio"]?.count).toBe(12);
    expect(snapshot.tools["image-optimizer"]?.bytesSaved).toBe(1048576);
    expect(snapshot.daily["2026-12-06"]).toBe(17);
  });
});
