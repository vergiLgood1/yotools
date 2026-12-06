import {
  formatDateKey,
  type UsageAnalyticsSnapshot,
} from "@/lib/analytics-tracker";
import type { ToolItem } from "@/lib/tools-catalog";

const TOOLS_HASH_KEY = "yotools:analytics:tools";
const DAILY_HASH_KEY = "yotools:analytics:daily";

const MAX_ITEMS_PER_EVENT = 500;
const MAX_BYTES_SAVED_PER_EVENT = 500 * 1024 * 1024; // 500 MB

export interface ValidatedUsageEvent {
  toolId: string;
  itemsProcessed: number;
  bytesSaved: number;
}

export function isUpstashConfigured(): boolean {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return false;

  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateUsagePayload(
  payload: unknown,
  catalog: ToolItem[]
): { ok: true; data: ValidatedUsageEvent } | { ok: false; error: string } {
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "Payload harus berupa objek JSON." };
  }

  const record = payload as Record<string, unknown>;
  const toolId = typeof record.toolId === "string" ? record.toolId.trim() : "";

  const isKnownTool = catalog.some((item) => item.id === toolId);
  if (!isKnownTool) {
    return { ok: false, error: "toolId tidak terdaftar di katalog YoTools." };
  }

  const rawItems = Number(record.itemsProcessed ?? 1);
  const itemsProcessed = Number.isFinite(rawItems)
    ? Math.max(1, Math.min(MAX_ITEMS_PER_EVENT, Math.round(rawItems)))
    : 1;

  const rawBytes = Number(record.bytesSaved ?? 0);
  const bytesSaved = Number.isFinite(rawBytes)
    ? Math.max(0, Math.min(MAX_BYTES_SAVED_PER_EVENT, Math.round(rawBytes)))
    : 0;

  return {
    ok: true,
    data: { toolId, itemsProcessed, bytesSaved },
  };
}

function parseRedisHashPairs(raw: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (Array.isArray(raw)) {
    for (let i = 0; i + 1 < raw.length; i += 2) {
      const key = String(raw[i]);
      const val = String(raw[i + 1]);
      result[key] = val;
    }
    return result;
  }

  if (raw && typeof raw === "object") {
    for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
      result[key] = String(val);
    }
  }
  return result;
}

export function parseUpstashHashesToSnapshot(
  rawToolsHash: unknown,
  rawDailyHash: unknown
): UsageAnalyticsSnapshot {
  const toolsPairs = parseRedisHashPairs(rawToolsHash);
  const dailyPairs = parseRedisHashPairs(rawDailyHash);

  const tools: UsageAnalyticsSnapshot["tools"] = {};

  for (const [field, rawVal] of Object.entries(toolsPairs)) {
    const sepIdx = field.lastIndexOf(":");
    if (sepIdx <= 0) continue;

    const toolId = field.slice(0, sepIdx);
    const metric = field.slice(sepIdx + 1);
    const num = Number(rawVal);
    if (!Number.isFinite(num)) continue;

    if (!tools[toolId]) {
      tools[toolId] = {
        count: 0,
        itemsProcessed: 0,
        bytesSaved: 0,
        lastUsedAt: 0,
      };
    }

    if (metric === "count") tools[toolId].count = num;
    else if (metric === "items") tools[toolId].itemsProcessed = num;
    else if (metric === "bytes") tools[toolId].bytesSaved = num;
    else if (metric === "last") tools[toolId].lastUsedAt = num;
  }

  const daily: Record<string, number> = {};
  for (const [dateKey, rawVal] of Object.entries(dailyPairs)) {
    const num = Number(rawVal);
    if (Number.isFinite(num) && num > 0) {
      daily[dateKey] = num;
    }
  }

  return {
    version: 1,
    tools,
    daily,
  };
}

async function runUpstashPipeline(
  commands: Array<Array<string | number>>
): Promise<Array<{ result?: unknown; error?: string }>> {
  const baseUrl = process.env.UPSTASH_REDIS_REST_URL!.trim().replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!.trim();

  const res = await fetch(`${baseUrl}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Upstash REST error: HTTP ${res.status}`);
  }

  return (await res.json()) as Array<{ result?: unknown; error?: string }>;
}

export async function recordGlobalUsageInUpstash(
  event: ValidatedUsageEvent,
  now: Date = new Date()
): Promise<void> {
  const dayKey = formatDateKey(now);

  await runUpstashPipeline([
    ["HINCRBY", TOOLS_HASH_KEY, `${event.toolId}:count`, 1],
    ["HINCRBY", TOOLS_HASH_KEY, `${event.toolId}:items`, event.itemsProcessed],
    ["HINCRBY", TOOLS_HASH_KEY, `${event.toolId}:bytes`, event.bytesSaved],
    ["HSET", TOOLS_HASH_KEY, `${event.toolId}:last`, now.getTime()],
    ["HINCRBY", DAILY_HASH_KEY, dayKey, 1],
  ]);
}

export async function fetchGlobalUsageFromUpstash(): Promise<UsageAnalyticsSnapshot> {
  const results = await runUpstashPipeline([
    ["HGETALL", TOOLS_HASH_KEY],
    ["HGETALL", DAILY_HASH_KEY],
  ]);

  return parseUpstashHashesToSnapshot(results[0]?.result, results[1]?.result);
}
