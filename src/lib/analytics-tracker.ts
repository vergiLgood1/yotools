import type { ToolItem } from "@/lib/tools-catalog";

export const ANALYTICS_STORAGE_KEY = "yotools_usage_analytics_v1";
export const ANALYTICS_UPDATED_EVENT = "yotools:analytics-updated";

export interface ToolUsageEntry {
  count: number;
  itemsProcessed: number;
  bytesSaved: number;
  lastUsedAt: number;
}

export interface UsageAnalyticsSnapshot {
  version: 1;
  tools: Record<string, ToolUsageEntry>;
  daily: Record<string, number>;
}

export interface TopToolStat {
  id: string;
  title: string;
  category: string;
  href?: string;
  count: number;
  itemsProcessed: number;
  bytesSaved: number;
  sharePercent: number;
}

export interface DailyActivityPoint {
  date: string;
  label: string;
  count: number;
}

export interface AnalyticsSummary {
  totalUses: number;
  totalItemsProcessed: number;
  totalBytesSaved: number;
  usedToolsCount: number;
  topTool: TopToolStat | null;
  topTools: TopToolStat[];
  dailySeries: DailyActivityPoint[];
  catalogStats: {
    totalTools: number;
    activeTools: number;
    browserOnlyTools: number;
    browserOnlyPercent: number;
    uniqueTagsCount: number;
    categories: Array<{ category: string; count: number }>;
  };
}

function emptySnapshot(): UsageAnalyticsSnapshot {
  return {
    version: 1,
    tools: {},
    daily: {},
  };
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function loadUsageAnalytics(): UsageAnalyticsSnapshot {
  if (typeof window === "undefined") {
    return emptySnapshot();
  }

  try {
    const raw = window.localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (!raw) return emptySnapshot();
    const parsed = JSON.parse(raw) as Partial<UsageAnalyticsSnapshot>;
    if (!parsed || typeof parsed !== "object") return emptySnapshot();

    return {
      version: 1,
      tools:
        parsed.tools && typeof parsed.tools === "object" ? parsed.tools : {},
      daily:
        parsed.daily && typeof parsed.daily === "object" ? parsed.daily : {},
    };
  } catch {
    return emptySnapshot();
  }
}

function saveUsageAnalytics(snapshot: UsageAnalyticsSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(snapshot));
    window.dispatchEvent(new CustomEvent(ANALYTICS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function recordToolUsage(params: {
  toolId: string;
  itemsProcessed?: number;
  bytesSaved?: number;
  now?: Date;
}): void {
  if (typeof window === "undefined") return;

  const {
    toolId,
    itemsProcessed = 1,
    bytesSaved = 0,
    now = new Date(),
  } = params;

  const snapshot = loadUsageAnalytics();
  const prev = snapshot.tools[toolId] ?? {
    count: 0,
    itemsProcessed: 0,
    bytesSaved: 0,
    lastUsedAt: 0,
  };

  snapshot.tools[toolId] = {
    count: prev.count + 1,
    itemsProcessed: prev.itemsProcessed + Math.max(1, itemsProcessed),
    bytesSaved: prev.bytesSaved + Math.max(0, bytesSaved),
    lastUsedAt: now.getTime(),
  };

  const dayKey = formatDateKey(now);
  snapshot.daily[dayKey] = (snapshot.daily[dayKey] ?? 0) + 1;

  // Keep only the most recent 30 days to avoid unbounded storage growth
  const sortedDays = Object.keys(snapshot.daily).sort();
  if (sortedDays.length > 30) {
    for (const oldKey of sortedDays.slice(0, sortedDays.length - 30)) {
      delete snapshot.daily[oldKey];
    }
  }

  saveUsageAnalytics(snapshot);

  // Sync to global backend (Upstash Redis) when available; never block UI
  if (typeof fetch === "function") {
    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toolId,
        itemsProcessed: Math.max(1, itemsProcessed),
        bytesSaved: Math.max(0, bytesSaved),
      }),
      keepalive: true,
    }).catch(() => {});
  }
}

export function resetUsageAnalytics(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ANALYTICS_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(ANALYTICS_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function computeAnalyticsSummary(
  catalog: ToolItem[],
  snapshot: UsageAnalyticsSnapshot,
  referenceDate: Date | null = null
): AnalyticsSummary {
  let totalUses = 0;
  let totalItemsProcessed = 0;
  let totalBytesSaved = 0;
  let usedToolsCount = 0;

  const rawRows = catalog.map((tool) => {
    const entry = snapshot.tools[tool.id];
    const count = entry?.count ?? 0;
    const itemsProcessed = entry?.itemsProcessed ?? 0;
    const bytesSaved = entry?.bytesSaved ?? 0;

    totalUses += count;
    totalItemsProcessed += itemsProcessed;
    totalBytesSaved += bytesSaved;
    if (count > 0) usedToolsCount += 1;

    return {
      id: tool.id,
      title: tool.title,
      category: tool.category,
      href: tool.href,
      count,
      itemsProcessed,
      bytesSaved,
    };
  });

  const topTools: TopToolStat[] = rawRows
    .map((row) => ({
      ...row,
      sharePercent:
        totalUses > 0 ? Math.round((row.count / totalUses) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count || b.itemsProcessed - a.itemsProcessed);

  const topTool =
    topTools.length > 0 && topTools[0].count > 0 ? topTools[0] : null;

  const dailySeries: DailyActivityPoint[] = [];
  if (referenceDate) {
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(referenceDate);
      d.setDate(referenceDate.getDate() - offset);
      const key = formatDateKey(d);
      const label = `${d.getDate()}/${d.getMonth() + 1}`;
      dailySeries.push({
        date: key,
        label,
        count: snapshot.daily[key] ?? 0,
      });
    }
  } else {
    for (let offset = 6; offset >= 0; offset -= 1) {
      dailySeries.push({
        date: `day-${offset}`,
        label: "—",
        count: 0,
      });
    }
  }

  const activeTools = catalog.filter((t) => t.status === "Aktif").length;
  const browserOnlyTools = catalog.filter(
    (t) => t.runtime === "100% Browser"
  ).length;
  const uniqueTags = new Set<string>();
  const categoryMap = new Map<string, number>();

  for (const tool of catalog) {
    for (const tag of tool.tags) {
      uniqueTags.add(tag);
    }
    categoryMap.set(tool.category, (categoryMap.get(tool.category) ?? 0) + 1);
  }

  return {
    totalUses,
    totalItemsProcessed,
    totalBytesSaved,
    usedToolsCount,
    topTool,
    topTools,
    dailySeries,
    catalogStats: {
      totalTools: catalog.length,
      activeTools,
      browserOnlyTools,
      browserOnlyPercent:
        catalog.length > 0
          ? Math.round((browserOnlyTools / catalog.length) * 100)
          : 0,
      uniqueTagsCount: uniqueTags.size,
      categories: Array.from(categoryMap.entries()).map(([category, count]) => ({
        category,
        count,
      })),
    },
  };
}
