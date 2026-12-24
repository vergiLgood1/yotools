import { describe, expect, it } from "bun:test";
import { formatDateKey, TOOLS_CATALOG } from "@yotools/shared";
import {
  computeAnalyticsSummary,
  type UsageAnalyticsSnapshot,
} from "../lib/analytics-tracker";

describe("Analytics tracker & summary", () => {
  it("computes empty usage summary accurately from catalog", () => {
    const summary = computeAnalyticsSummary(
      TOOLS_CATALOG,
      { version: 1, tools: {}, daily: {}, features: {}, hours: {} },
      new Date("2026-12-06T12:00:00.000Z")
    );

    expect(summary.totalUses).toBe(0);
    expect(summary.topTool).toBeNull();
    expect(summary.dailySeries).toHaveLength(7);
    expect(summary.catalogStats.totalTools).toBe(TOOLS_CATALOG.length);
    expect(summary.catalogStats.activeTools).toBe(TOOLS_CATALOG.length);
    expect(summary.catalogStats.browserOnlyPercent).toBeGreaterThan(80);
  });

  it("ranks top tools, computes growth, peak hour, and feature breakdowns", () => {
    const refDate = new Date(2026, 11, 6, 12, 0, 0);
    const todayKey = formatDateKey(refDate);
    const prevWeekDate = new Date(2026, 10, 27, 12, 0, 0);
    const prevWeekKey = formatDateKey(prevWeekDate);

    const snapshot: UsageAnalyticsSnapshot = {
      version: 1,
      tools: {
        "image-optimizer": {
          count: 6,
          itemsProcessed: 14,
          bytesSaved: 2_400_000,
          lastUsedAt: refDate.getTime(),
        },
        "media-downloader": {
          count: 4,
          itemsProcessed: 4,
          bytesSaved: 0,
          lastUsedAt: refDate.getTime() - 1000,
        },
      },
      daily: {
        [prevWeekKey]: 5,
        [todayKey]: 10,
      },
      features: {
        "platform:tiktok": 3,
        "platform:instagram": 1,
        "image:webp": 6,
      },
      hours: {
        "14": 2,
        "20": 8,
      },
    };

    const summary = computeAnalyticsSummary(TOOLS_CATALOG, snapshot, refDate);
    expect(summary.totalUses).toBe(10);
    expect(summary.totalItemsProcessed).toBe(18);
    expect(summary.totalBytesSaved).toBe(2_400_000);
    expect(summary.avgBytesSavedPerCompression).toBe(400_000);
    expect(summary.browserOnlyUsagePercent).toBe(60);
    expect(summary.weeklyGrowthPercent).toBe(100);
    expect(summary.peakHour?.label).toBe("20:00");
    expect(summary.busiestDay).toEqual({ date: todayKey, count: 10 });
    expect(summary.topTool?.id).toBe("image-optimizer");
    expect(summary.platformBreakdown[0]?.label).toBe("TikTok");
    expect(summary.platformBreakdown[0]?.sharePercent).toBe(75);
    expect(summary.topFeatures[0]?.label).toBe("Image → WebP");
  });

});
