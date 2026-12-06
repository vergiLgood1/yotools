"use client";

import * as React from "react";
import Link from "next/link";
import {
  ActivityIcon,
  ArrowUpRightIcon,
  BarChart3Icon,
  HardDriveDownloadIcon,
  LayersIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  StarIcon,
  TrophyIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  ANALYTICS_UPDATED_EVENT,
  computeAnalyticsSummary,
  loadUsageAnalytics,
  resetUsageAnalytics,
  type UsageAnalyticsSnapshot,
} from "@/lib/analytics-tracker";
import { formatBytes } from "@/lib/image-optimizer";
import { TOOLS_CATALOG } from "@/lib/tools-catalog";

interface GithubRepoStats {
  stars: number;
  forks: number;
  openIssues: number;
}

const EMPTY_SNAPSHOT: UsageAnalyticsSnapshot = {
  version: 1,
  tools: {},
  daily: {},
};

export type AnalyticsMode = "global" | "local";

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

export function AnalyticsShowcase() {
  const { summary, hydrated, mode } = useYoToolsAnalytics();
  const [github, setGithub] = React.useState<GithubRepoStats | null>(null);

  React.useEffect(() => {
    let active = true;
    async function loadGithub() {
      try {
        const res = await fetch("https://api.github.com/repos/vergiLgood1/yotools", {
          headers: { Accept: "application/vnd.github+json" },
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          stargazers_count?: number;
          forks_count?: number;
          open_issues_count?: number;
        };
        if (active && typeof data.stargazers_count === "number") {
          setGithub({
            stars: data.stargazers_count,
            forks: data.forks_count ?? 0,
            openIssues: data.open_issues_count ?? 0,
          });
        }
      } catch {
        // Ignore network errors for optional public repo stats
      }
    }
    void loadGithub();
    return () => {
      active = false;
    };
  }, []);

  const maxDailyCount = React.useMemo(
    () => Math.max(1, ...summary.dailySeries.map((d) => d.count)),
    [summary.dailySeries]
  );

  const handleReset = () => {
    resetUsageAnalytics();
    toast.success("Statistik pemakaian lokal berhasil direset.");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-3xl shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Total Pemakaian</CardDescription>
            <ActivityIcon aria-hidden="true" className="size-4 text-brand-espresso" />
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <p className="font-mono text-3xl font-semibold tracking-tight">
              {hydrated ? summary.totalUses : "—"}
            </p>
            <p className="text-xs text-muted-foreground">
              {summary.totalItemsProcessed} item/berkas diproses{" "}
              {mode === "global" ? "secara global" : "di perangkat ini"}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Top Tool</CardDescription>
            <TrophyIcon aria-hidden="true" className="size-4 text-brand-espresso" />
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <p className="truncate text-xl font-semibold tracking-tight">
              {summary.topTool ? summary.topTool.title : "Belum ada data"}
            </p>
            <p className="text-xs text-muted-foreground">
              {summary.topTool
                ? `${summary.topTool.count}× dipakai (${summary.topTool.sharePercent}% dari total)`
                : "Gunakan salah satu tool untuk mulai menghitung"}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Ukuran Berkas Dihemat</CardDescription>
            <HardDriveDownloadIcon
              aria-hidden="true"
              className="size-4 text-brand-espresso"
            />
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <p className="font-mono text-3xl font-semibold tracking-tight">
              {hydrated ? formatBytes(summary.totalBytesSaved) : "—"}
            </p>
            <p className="text-xs text-muted-foreground">
              Dari kompresi Image Optimizer &amp; PDF Toolkit
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Arsitektur 100% Browser</CardDescription>
            <ShieldCheckIcon
              aria-hidden="true"
              className="size-4 text-brand-espresso"
            />
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <p className="font-mono text-3xl font-semibold tracking-tight">
              {summary.catalogStats.browserOnlyPercent}%
            </p>
            <p className="text-xs text-muted-foreground">
              {summary.catalogStats.browserOnlyTools} dari{" "}
              {summary.catalogStats.totalTools} tool tanpa upload server
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Top Tools Leaderboard + 7-Day Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-3xl shadow-xs lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg">Peringkat Top Tools</CardTitle>
              <CardDescription>
                {mode === "global"
                  ? "Agregat global seluruh pengunjung via Upstash Redis."
                  : "Dihitung otomatis di browser (isi env Upstash untuk mode global)."}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-mono text-[11px]">
                {mode === "global" ? "Global · Upstash" : "Mode Lokal"}
              </Badge>
              {mode === "local" && (
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  className="rounded-lg"
                  onClick={handleReset}
                >
                  <RotateCcwIcon data-icon="inline-start" />
                  Reset
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {summary.topTools.map((tool, idx) => (
              <div key={tool.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-secondary font-mono text-[11px] font-semibold text-secondary-foreground">
                      {idx + 1}
                    </span>
                    {tool.href ? (
                      <Link
                        href={tool.href}
                        className="inline-flex items-center gap-1 truncate font-medium hover:underline"
                      >
                        <span className="truncate">{tool.title}</span>
                        <ArrowUpRightIcon
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-muted-foreground"
                        />
                      </Link>
                    ) : (
                      <span className="truncate font-medium">{tool.title}</span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-xs text-muted-foreground">
                    <span>{tool.count}×</span>
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {tool.sharePercent}%
                    </Badge>
                  </div>
                </div>
                <Progress value={tool.sharePercent} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* 7-Day Activity */}
          <Card className="rounded-3xl shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Aktivitas 7 Hari</CardTitle>
                <CardDescription>
                  Tren penggunaan harian di browser ini.
                </CardDescription>
              </div>
              <BarChart3Icon aria-hidden="true" className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex h-36 items-end justify-between gap-2 pt-4">
                {summary.dailySeries.map((point) => {
                  const heightPct =
                    point.count > 0
                      ? Math.max(14, Math.round((point.count / maxDailyCount) * 100))
                      : 6;
                  return (
                    <div
                      key={point.date}
                      className="flex flex-1 flex-col items-center gap-1.5"
                    >
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {point.count > 0 ? point.count : ""}
                      </span>
                      <div className="flex h-24 w-full items-end">
                        <div
                          className={`w-full rounded-t-lg transition-all ${
                            point.count > 0
                              ? "bg-brand-yellow border border-brand-espresso/20"
                              : "bg-muted"
                          }`}
                          style={{ height: `${heightPct}%` }}
                          title={`${point.date}: ${point.count} pemakaian`}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {point.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Catalog & Repo Summary */}
          <Card className="rounded-3xl shadow-xs">
            <CardHeader>
              <CardTitle className="text-lg">Ringkasan Ekosistem</CardTitle>
              <CardDescription>
                Cakupan katalog &amp; statistik repositori publik.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {summary.catalogStats.categories.map((cat) => (
                  <Badge key={cat.category} variant="outline" className="gap-1.5">
                    <LayersIcon aria-hidden="true" className="size-3" />
                    {cat.category}: {cat.count}
                  </Badge>
                ))}
              </div>

              <Separator />

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl border border-border/80 bg-muted/30 p-3">
                  <p className="font-mono text-lg font-semibold">
                    {summary.catalogStats.activeTools}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Tool Aktif</p>
                </div>
                <div className="rounded-2xl border border-border/80 bg-muted/30 p-3">
                  <p className="font-mono text-lg font-semibold">
                    {summary.catalogStats.uniqueTagsCount}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Format/Tag</p>
                </div>
                <div className="rounded-2xl border border-border/80 bg-muted/30 p-3">
                  <p className="inline-flex items-center gap-1 font-mono text-lg font-semibold">
                    <StarIcon
                      aria-hidden="true"
                      className="size-3.5 fill-current text-amber-500"
                    />
                    {github ? github.stars : "—"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">GitHub Stars</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
