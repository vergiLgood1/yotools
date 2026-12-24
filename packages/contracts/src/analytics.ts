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
  features: Record<string, number>;
  hours: Record<string, number>;
}

export interface ValidatedUsageEvent {
  toolId: string;
  itemsProcessed: number;
  bytesSaved: number;
  feature?: string;
  hour?: number;
}

export type AnalyticsMode = "local" | "global";

export interface AnalyticsGetResponse {
  mode: AnalyticsMode;
  configured: boolean;
  snapshot: UsageAnalyticsSnapshot | null;
  error?: string;
}

export interface AnalyticsPostResponse {
  ok: boolean;
  mode?: AnalyticsMode;
  configured?: boolean;
  error?: string;
}
