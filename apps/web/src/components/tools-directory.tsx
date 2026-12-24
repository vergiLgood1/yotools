"use client";

import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/shared/components/ui/input-group";
import { Separator } from "@/shared/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import {
  TOOL_CATEGORIES,
  TOOLS_CATALOG,
  type ToolCategoryId,
  type ToolStatus,
} from "@/shared/data/tools-catalog";
import {
  ArrowRightIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type StatusFilter = "all" | ToolStatus;

export function ToolsDirectory() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<ToolCategoryId>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      if (activeCategory !== "all" && tool.categoryId !== activeCategory) {
        return false;
      }
      if (statusFilter !== "all" && tool.status !== statusFilter) {
        return false;
      }
      if (!q) return true;

      return (
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, query, statusFilter]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ToolCategoryId, number> = {
      all: TOOLS_CATALOG.length,
      media: 0,
      image: 0,
      document: 0,
      developer: 0,
      link: 0,
    };
    for (const tool of TOOLS_CATALOG) {
      counts[tool.categoryId] += 1;
    }
    return counts;
  }, []);

  const resetFilters = () => {
    setQuery("");
    setActiveCategory("all");
    setStatusFilter("all");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Search Bar & Status Filter */}
      <Card className="rounded-3xl shadow-xs">
        <CardContent className="flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <InputGroup className="h-11 w-full rounded-xl md:max-w-md">
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari utilitas, format (MP4, PDF, WebP, JSON)..."
                aria-label="Cari utilitas"
              />
              {query && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-xs"
                    aria-label="Hapus pencarian"
                    onClick={() => setQuery("")}
                  >
                    <XIcon />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <SlidersHorizontalIcon aria-hidden="true" className="size-3.5" />
                Status:
              </span>
              <ToggleGroup
                value={[statusFilter]}
                onValueChange={(values) => {
                  const next = values[0] as StatusFilter | undefined;
                  if (next) setStatusFilter(next);
                }}
                variant="outline"
                size="sm"
              >
                <ToggleGroupItem value="all">Semua</ToggleGroupItem>
                <ToggleGroupItem value="Aktif">Aktif</ToggleGroupItem>
                <ToggleGroupItem value="Segera Hadir">
                  Segera Hadir
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>

          <Separator />

          {/* Category Tabs */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Tabs
              value={activeCategory}
              onValueChange={(val) => setActiveCategory(val as ToolCategoryId)}
              className="w-full overflow-x-auto"
            >
              <TabsList className="h-auto w-max flex-nowrap gap-1 bg-muted/70 p-1">
                {TOOL_CATEGORIES.map((cat) => (
                  <TabsTrigger
                    key={cat.id}
                    value={cat.id}
                    className="gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm"
                  >
                    <span>{cat.label}</span>
                    <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                      {categoryCounts[cat.id]}
                    </Badge>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <span
              role="status"
              aria-live="polite"
              className="shrink-0 font-mono text-xs text-muted-foreground"
            >
              {filteredTools.length} / {TOOLS_CATALOG.length} tools
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Grid Tools / Empty State */}
      {filteredTools.length === 0 ? (
        <Card className="rounded-3xl">
          <CardContent className="p-8">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchIcon />
                </EmptyMedia>
                <EmptyTitle>Utilitas tidak ditemukan</EmptyTitle>
                <EmptyDescription>
                  Tidak ada tool yang cocok dengan pencarian &ldquo;{query}&rdquo;
                  atau filter kategori yang dipilih.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  variant="outline"
                  className="rounded-xl"
                  onClick={resetFilters}
                >
                  Reset Filter
                </Button>
              </EmptyContent>
            </Empty>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => (
            <Card
              key={tool.id}
              className="flex flex-col justify-between rounded-3xl transition-shadow hover:shadow-sm"
            >
              <CardHeader className="gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-brand-espresso">
                    <tool.icon className="size-5" />
                  </div>
                  <Badge
                    variant={tool.status === "Aktif" ? "default" : "secondary"}
                  >
                    {tool.status}
                  </Badge>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    {tool.category}
                  </span>
                  <CardTitle className="text-xl font-medium tracking-[-0.02em]">
                    {tool.title}
                  </CardTitle>
                </div>

                <CardDescription className="text-sm leading-relaxed">
                  {tool.description}
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {tool.tags.slice(0, 4).map((tag) => (
                    <Badge key={tag} variant="outline" className="font-normal">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>

              <CardFooter className="justify-between gap-3 border-t border-border/60 pt-4">
                <span className="font-mono text-[11px] text-muted-foreground">
                  {tool.runtime}
                </span>
                {tool.href ? (
                  <Button
                    size="sm"
                    className="rounded-xl px-4"
                    render={<Link href={tool.href} />}
                    nativeButton={false}
                  >
                    Buka Tool
                    <ArrowRightIcon data-icon="inline-end" />
                  </Button>
                ) : (
                  <Badge variant="outline">Segera Hadir</Badge>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
