import { Redis } from "@upstash/redis";
import {
  formatDateKey,
  type UsageAnalyticsSnapshot,
} from "@/lib/analytics-tracker";
import type { ToolItem } from "@/lib/tools-catalog";

const TOOLS_HASH_KEY = "yotools:analytics:tools";
const DAILY_HASH_KEY = "yotools:analytics:daily";
const FEATURES_HASH_KEY = "yotools:analytics:features";
const HOURS_HASH_KEY = "yotools:analytics:hours";

const MAX_ITEMS_PER_EVENT = 500;
const MAX_BYTES_SAVED_PER_EVENT = 500 * 1024 * 1024; // 500 MB
const FEATURE_KEY_PATTERN = /^[a-z0-9:_-]{2,48}$/;

export interface ValidatedUsageEvent {
  toolId: string;
  itemsProcessed: number;
  bytesSaved: number;
  feature?: string;
  hour?: number;
}

function resolveUpstashCredentials(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ??
    process.env.KV_REST_API_URL ??
    ""
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ??
    process.env.KV_REST_API_TOKEN ??
    ""
  ).trim();

  if (!url || !token) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return { url, token };
  } catch {
    return null;
  }
}

let cachedClient: { url: string; token: string; client: Redis } | null = null;

function getUpstashClient(): Redis {
  const creds = resolveUpstashCredentials();
  if (!creds) {
    throw new Error("Upstash Redis environment variables are not configured.");
  }

  if (
    cachedClient &&
    cachedClient.url === creds.url &&
    cachedClient.token === creds.token
  ) {
    return cachedClient.client;
  }

  const client = new Redis({ url: creds.url, token: creds.token });
  cachedClient = { ...creds, client };
  return client;
}

export function isUpstashConfigured(): boolean {
  return resolveUpstashCredentials() !== null;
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

  const rawFeature =
    typeof record.feature === "string" ? record.feature.trim().toLowerCase() : "";
  const feature = FEATURE_KEY_PATTERN.test(rawFeature) ? rawFeature : undefined;

  const rawHour = record.hour;
  const parsedHour =
    typeof rawHour === "number" &&
    Number.isInteger(rawHour) &&
    rawHour >= 0 &&
    rawHour <= 23
      ? rawHour
      : undefined;

  return {
    ok: true,
    data: { toolId, itemsProcessed, bytesSaved, feature, hour: parsedHour },
  };
}

function parseRedisHashPairs(raw: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (Array.isArray(raw)) {
    for (let i = 0; i + 1 < raw.length; i += 2) {
      result[String(raw[i])] = String(raw[i + 1]);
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

function parseCountHash(raw: unknown): Record<string, number> {
  const pairs = parseRedisHashPairs(raw);
  const result: Record<string, number> = {};
  for (const [key, rawVal] of Object.entries(pairs)) {
    const num = Number(rawVal);
    if (Number.isFinite(num) && num > 0) {
      result[key] = num;
    }
  }
  return result;
}

export function parseUpstashHashesToSnapshot(
  rawToolsHash: unknown,
  rawDailyHash: unknown,
  rawFeaturesHash?: unknown,
  rawHoursHash?: unknown
): UsageAnalyticsSnapshot {
  const toolsPairs = parseRedisHashPairs(rawToolsHash);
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

  return {
    version: 1,
    tools,
    daily: parseCountHash(rawDailyHash),
    features: parseCountHash(rawFeaturesHash),
    hours: parseCountHash(rawHoursHash),
  };
}

export async function recordGlobalUsageInUpstash(
  event: ValidatedUsageEvent,
  now: Date = new Date()
): Promise<void> {
  const redis = getUpstashClient();
  const dayKey = formatDateKey(now);
  const hourKey = String(event.hour ?? now.getHours()).padStart(2, "0");

  const pipeline = redis.pipeline();
  pipeline.hincrby(TOOLS_HASH_KEY, `${event.toolId}:count`, 1);
  pipeline.hincrby(TOOLS_HASH_KEY, `${event.toolId}:items`, event.itemsProcessed);
  pipeline.hincrby(TOOLS_HASH_KEY, `${event.toolId}:bytes`, event.bytesSaved);
  pipeline.hset(TOOLS_HASH_KEY, { [`${event.toolId}:last`]: now.getTime() });
  pipeline.hincrby(DAILY_HASH_KEY, dayKey, 1);
  pipeline.hincrby(HOURS_HASH_KEY, hourKey, 1);

  if (event.feature) {
    pipeline.hincrby(FEATURES_HASH_KEY, event.feature, 1);
  }

  await pipeline.exec();
}

export async function fetchGlobalUsageFromUpstash(): Promise<UsageAnalyticsSnapshot> {
  const redis = getUpstashClient();
  const [toolsRaw, dailyRaw, featuresRaw, hoursRaw] = await Promise.all([
    redis.hgetall<Record<string, unknown>>(TOOLS_HASH_KEY),
    redis.hgetall<Record<string, unknown>>(DAILY_HASH_KEY),
    redis.hgetall<Record<string, unknown>>(FEATURES_HASH_KEY),
    redis.hgetall<Record<string, unknown>>(HOURS_HASH_KEY),
  ]);

  return parseUpstashHashesToSnapshot(toolsRaw, dailyRaw, featuresRaw, hoursRaw);
}
