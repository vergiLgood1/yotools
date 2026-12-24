"use client";

import Link from "next/link";
import {
  ActivityIcon,
  ArrowRightIcon,
  HardDriveDownloadIcon,
  ShieldCheckIcon,
  TrophyIcon,
} from "lucide-react";
import { useYoToolsAnalytics } from "@/shared/hooks/use-yotools-analytics";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Progress } from "@/shared/components/ui/progress";
import { formatBytes } from "@yotools/shared";

export function AnalyticsShowcaseSection() {
  const { summary, hydrated, mode } = useYoToolsAnalytics();
  const topThree = summary.topTools.slice(0, 3);

  return (
    <section id="analitik" className="flex flex-col gap-10">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
        <div className="flex flex-col gap-3 lg:col-span-8">
          <Badge variant="secondary" className="w-fit text-brand-espresso">
            Analytics Showcase
          </Badge>
          <h2 className="text-3xl font-medium tracking-[-0.04em] sm:text-5xl">
            Statistik pemakaian yang{" "}
            <span className="font-serif italic font-medium text-brand-espresso">
              terhitung otomatis.
            </span>
          </h2>
        </div>
        <div className="flex flex-col items-start gap-3 lg:col-span-4 lg:items-end">
          <p className="text-sm leading-relaxed text-muted-foreground lg:text-right">
            Memantau jumlah pemakaian, peringkat top tools, dan penghematan
            ukuran berkas secara privat di perangkat Anda.
          </p>
          <Button
            variant="outline"
            className="rounded-xl"
            render={<Link href="/analytics" />}
            nativeButton={false}
          >
            Buka Analytics Lengkap
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
          <Card className="rounded-3xl shadow-xs">
            <CardContent className="flex flex-col gap-2 p-6">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Total Pemakaian</span>
                <ActivityIcon aria-hidden="true" className="size-4 text-brand-espresso" />
              </div>
              <p className="font-mono text-3xl font-semibold tracking-tight">
                {hydrated ? summary.totalUses : "—"}
              </p>
              <p className="text-xs text-muted-foreground">
                {summary.totalItemsProcessed} item diproses
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-xs">
            <CardContent className="flex flex-col gap-2 p-6">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Ukuran Dihemat</span>
                <HardDriveDownloadIcon
                  aria-hidden="true"
                  className="size-4 text-brand-espresso"
                />
              </div>
              <p className="font-mono text-3xl font-semibold tracking-tight">
                {hydrated ? formatBytes(summary.totalBytesSaved) : "—"}
              </p>
              <p className="text-xs text-muted-foreground">
                Kompresi gambar &amp; PDF
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-xs">
            <CardContent className="flex flex-col gap-2 p-6">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>100% Browser</span>
                <ShieldCheckIcon
                  aria-hidden="true"
                  className="size-4 text-brand-espresso"
                />
              </div>
              <p className="font-mono text-3xl font-semibold tracking-tight">
                {summary.catalogStats.browserOnlyPercent}%
              </p>
              <p className="text-xs text-muted-foreground">
                {summary.catalogStats.activeTools} tool siap pakai
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-3xl shadow-xs lg:col-span-5">
          <CardContent className="flex flex-col gap-3.5 p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                <TrophyIcon aria-hidden="true" className="size-4 text-brand-espresso" />
                Top 3 Tools
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {mode === "global" ? "Live global" : "Real-time"}
              </span>
            </div>

            {topThree.map((tool, index) => (
              <div key={tool.id} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate font-medium">
                    {index + 1}. {tool.title}
                  </span>
                  <span className="font-mono text-muted-foreground">
                    {tool.count}× ({tool.sharePercent}%)
                  </span>
                </div>
                <Progress value={tool.sharePercent} className="h-1.5" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
