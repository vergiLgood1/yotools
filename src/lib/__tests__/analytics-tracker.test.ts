import { describe, expect, it } from "bun:test";
import {
  computeAnalyticsSummary,
  formatDateKey,
  type UsageAnalyticsSnapshot,
} from "../analytics-tracker";
import { TOOLS_CATALOG } from "../tools-catalog";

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
});
