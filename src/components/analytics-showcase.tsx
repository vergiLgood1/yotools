"use client";

import * as React from "react";
import Link from "next/link";
import {
  ActivityIcon,
  ArrowUpRightIcon,
  BarChart3Icon,
  ClockIcon,
  FlameIcon,
  GitForkIcon,
  HardDriveDownloadIcon,
  LayersIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  TrendingUpIcon,
  TrophyIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  ANALYTICS_UPDATED_EVENT,
  computeAnalyticsSummary,
  loadUsageAnalytics,
  type UsageAnalyticsSnapshot,
} from "@/lib/analytics-tracker";
import { formatBytes } from "@/lib/image-optimizer";
import { TOOLS_CATALOG } from "@/lib/tools-catalog";

interface GithubRepoStats {
  stars: number;
  forks: number;
  openIssues: number;
  pushedAt: string | null;
}

const EMPTY_SNAPSHOT: UsageAnalyticsSnapshot = {
  version: 1,
  tools: {},
  daily: {},
  features: {},
  hours: {},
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
          pushed_at?: string;
        };
        if (active && typeof data.stargazers_count === "number") {
          setGithub({
            stars: data.stargazers_count,
            forks: data.forks_count ?? 0,
            openIssues: data.open_issues_count ?? 0,
            pushedAt: data.pushed_at ? data.pushed_at.slice(0, 10) : null,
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
              {summary.avgBytesSavedPerCompression > 0
                ? `Rata-rata ${formatBytes(summary.avgBytesSavedPerCompression)} / kompresi`
                : "Dari Image Optimizer & PDF Toolkit"}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Pemakaian 100% Browser</CardDescription>
            <ShieldCheckIcon
              aria-hidden="true"
              className="size-4 text-brand-espresso"
            />
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <p className="font-mono text-3xl font-semibold tracking-tight">
              {hydrated ? `${summary.browserOnlyUsagePercent}%` : "—"}
            </p>
            <p className="text-xs text-muted-foreground">
              {summary.catalogStats.browserOnlyTools} dari{" "}
              {summary.catalogStats.totalTools} tool tanpa upload server
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Top Tools Leaderboard + 7-Day Activity & Peak Insights */}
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
            <Badge variant="secondary" className="font-mono text-[11px]">
              {mode === "global" ? "Global · Upstash" : "Mode Lokal"}
            </Badge>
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
          {/* 7-Day Activity + Peak Insights */}
          <Card className="rounded-3xl shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-lg">Aktivitas 7 Hari</CardTitle>
                <CardDescription>
                  Tren penggunaan harian &amp; waktu puncak.
                </CardDescription>
              </div>
              {summary.weeklyGrowthPercent !== null ? (
                <Badge variant="secondary" className="gap-1 font-mono text-[11px]">
                  <TrendingUpIcon aria-hidden="true" className="size-3" />
                  {summary.weeklyGrowthPercent >= 0
                    ? `+${summary.weeklyGrowthPercent}%`
                    : `${summary.weeklyGrowthPercent}%`}{" "}
                  vs minggu lalu
                </Badge>
              ) : (
                <BarChart3Icon
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex h-36 items-end justify-between gap-2 pt-2">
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
                              ? "border border-brand-espresso/20 bg-brand-yellow"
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

              <Separator />

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2.5 rounded-2xl border border-border/80 bg-muted/30 p-3">
                  <ClockIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-brand-espresso"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground">Jam Sibuk</p>
                    <p className="truncate font-mono font-semibold">
                      {summary.peakHour
                        ? `${summary.peakHour.label} (${summary.peakHour.count}×)`
                        : "Belum ada data"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-border/80 bg-muted/30 p-3">
                  <FlameIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-brand-espresso"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground">
                      Hari Teraktif
                    </p>
                    <p className="truncate font-mono font-semibold">
                      {summary.busiestDay
                        ? `${summary.busiestDay.date} (${summary.busiestDay.count}×)`
                        : "Belum ada data"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Insights Row: Downloader Platforms + Feature Adoption + Repo Health */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-3xl shadow-xs lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Platform Downloader</CardTitle>
            <CardDescription>
              Distribusi tautan yang diekstrak di Media Downloader.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {summary.platformBreakdown.length > 0 ? (
              summary.platformBreakdown.map((item) => (
                <div key={item.key} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{item.label}</span>
                    <span className="font-mono text-muted-foreground">
                      {item.count}× ({item.sharePercent}%)
                    </span>
                  </div>
                  <Progress value={item.sharePercent} className="h-1.5" />
                </div>
              ))
            ) : (
              <Empty className="py-6">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ActivityIcon />
                  </EmptyMedia>
                  <EmptyTitle className="text-sm">Belum ada ekstraksi</EmptyTitle>
                  <EmptyDescription className="text-xs">
                    Ekstrak tautan di /downloader untuk melihat proporsi platform.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-3xl shadow-xs lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Mode &amp; Format Favorit</CardTitle>
            <CardDescription>
              Fitur yang paling sering dipakai di seluruh tools.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {summary.topFeatures.length > 0 ? (
              summary.topFeatures.map((item) => (
                <div key={item.key} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{item.label}</span>
                    <span className="font-mono text-muted-foreground">
                      {item.count}× ({item.sharePercent}%)
                    </span>
                  </div>
                  <Progress value={item.sharePercent} className="h-1.5" />
                </div>
              ))
            ) : (
              <Empty className="py-6">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <SparklesIcon />
                  </EmptyMedia>
                  <EmptyTitle className="text-sm">Belum ada fitur tercatat</EmptyTitle>
                  <EmptyDescription className="text-xs">
                    Gunakan QR, Image Optimizer, PDF, atau JSON untuk merekam
                    preferensi format.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-3xl shadow-xs lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Ekosistem &amp; GitHub Repo</CardTitle>
            <CardDescription>
              Statistik katalog dan kesehatan repositori publik.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-1.5">
              {summary.catalogStats.categories.map((cat) => (
                <Badge key={cat.category} variant="outline" className="gap-1.5">
                  <LayersIcon aria-hidden="true" className="size-3" />
                  {cat.category}: {cat.count}
                </Badge>
              ))}
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-2.5 text-center">
              <div className="rounded-2xl border border-border/80 bg-muted/30 p-3">
                <p className="inline-flex items-center gap-1 font-mono text-lg font-semibold">
                  <StarIcon
                    aria-hidden="true"
                    className="size-3.5 fill-current text-amber-500"
                  />
                  {github ? github.stars : "—"}
                </p>
                <p className="text-[11px] text-muted-foreground">Stars</p>
              </div>
              <div className="rounded-2xl border border-border/80 bg-muted/30 p-3">
                <p className="inline-flex items-center gap-1 font-mono text-lg font-semibold">
                  <GitForkIcon aria-hidden="true" className="size-3.5" />
                  {github ? github.forks : "—"}
                </p>
                <p className="text-[11px] text-muted-foreground">Forks</p>
              </div>
              <div className="rounded-2xl border border-border/80 bg-muted/30 p-3">
                <p className="font-mono text-lg font-semibold">
                  {summary.catalogStats.uniqueTagsCount}
                </p>
                <p className="text-[11px] text-muted-foreground">Format/Tag</p>
              </div>
              <div className="rounded-2xl border border-border/80 bg-muted/30 p-3">
                <p className="font-mono text-xs font-semibold">
                  {github?.pushedAt ?? "—"}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Update Terakhir
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
