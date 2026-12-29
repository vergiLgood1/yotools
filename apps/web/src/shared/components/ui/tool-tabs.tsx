"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "cn";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";

const SIDEBAR_QUERY = "(min-width: 768px)";

function subscribeToSidebarQuery(onChange: () => void) {
  const mediaQuery = window.matchMedia(SIDEBAR_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getSidebarSnapshot() {
  return window.matchMedia(SIDEBAR_QUERY).matches;
}

function getServerSidebarSnapshot() {
  return false;
}

export interface ToolTabItem {
  value: string;
  label: string;
  icon?: LucideIcon;
}

interface ToolTabsProps {
  items: ToolTabItem[];
  value: string;
  onValueChange: (value: string) => void;
  layout?: "bar" | "sidebar";
  className?: string;
  children: React.ReactNode;
}

export function ToolTabs({
  items,
  value,
  onValueChange,
  layout = "bar",
  className,
  children,
}: ToolTabsProps) {
  const isDesktop = React.useSyncExternalStore(
    subscribeToSidebarQuery,
    getSidebarSnapshot,
    getServerSidebarSnapshot
  );
  const isSidebar = layout === "sidebar";

  return (
    <Tabs
      value={value}
      orientation={isSidebar && isDesktop ? "vertical" : "horizontal"}
      onValueChange={(next) => {
        if (next !== null) onValueChange(String(next));
      }}
      className={cn(
        "flex flex-col gap-5",
        isSidebar &&
          "md:grid md:grid-cols-[220px_minmax(0,1fr)] md:items-start md:gap-6",
        className
      )}
    >
      <TabsList
        className={cn(
          "flex w-full gap-1 overflow-x-auto bg-muted/70 p-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          isSidebar
            ? "md:h-fit md:flex-col md:overflow-visible"
            : "sm:grid sm:grid-cols-[repeat(var(--tool-tab-count),minmax(0,1fr))]"
        )}
        style={
          isSidebar
            ? undefined
            : ({ "--tool-tab-count": items.length } as React.CSSProperties)
        }
      >
        {items.map(({ value: itemValue, label, icon: Icon }) => (
          <TabsTrigger
            key={itemValue}
            value={itemValue}
            className={cn(
              "gap-1.5 rounded-lg px-3 py-1.5",
              isSidebar
                ? "flex-none justify-start md:w-full"
                : "flex-1 justify-center sm:w-full"
            )}
          >
            {Icon ? (
              <Icon aria-hidden="true" className="size-3.5 shrink-0" />
            ) : null}
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {children}
    </Tabs>
  );
}
