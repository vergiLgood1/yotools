"use client";

import * as React from "react";
import type { AnalyticsMode } from "@yotools/contracts";
import { TOOLS_CATALOG } from "@/shared/data/tools-catalog";
import {
  ANALYTICS_UPDATED_EVENT,
  computeAnalyticsSummary,
  loadUsageAnalytics,
  type UsageAnalyticsSnapshot,
} from "@/shared/lib/analytics-tracker";

const EMPTY_SNAPSHOT: UsageAnalyticsSnapshot = {
  version: 1,
  tools: {},
  daily: {},
  features: {},
  hours: {},
};

export function useYoToolsAnalytics() {
  const [snapshot, setSnapshot] =
    React.useState<UsageAnalyticsSnapshot>(EMPTY_SNAPSHOT);
  const [mode, setMode] = React.useState<AnalyticsMode>("local");
  const [referenceDate, setReferenceDate] = React.useState<Date | null>(null);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    const loadAll = async () => {
      const localSnapshot = loadUsageAnalytics();
      if (active) {
        setSnapshot(localSnapshot);
        setReferenceDate(new Date());
        setHydrated(true);
      }

      try {
        const res = await fetch("/api/analytics", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          mode?: AnalyticsMode;
          snapshot?: UsageAnalyticsSnapshot | null;
        };
        if (active && data.mode === "global" && data.snapshot) {
          setSnapshot(data.snapshot);
          setMode("global");
        }
      } catch {
        // Keep localStorage fallback silently
      }
    };

    void loadAll();
    const onLocalSync = () => {
      void loadAll();
    };
    window.addEventListener(ANALYTICS_UPDATED_EVENT, onLocalSync);
    window.addEventListener("storage", onLocalSync);
    return () => {
      active = false;
      window.removeEventListener(ANALYTICS_UPDATED_EVENT, onLocalSync);
      window.removeEventListener("storage", onLocalSync);
    };
  }, []);

  const summary = React.useMemo(
    () => computeAnalyticsSummary(TOOLS_CATALOG, snapshot, referenceDate),
    [referenceDate, snapshot]
  );

  return { summary, hydrated, mode };
}
