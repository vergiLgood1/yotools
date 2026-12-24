"use client";

import { Marquee, MarqueeContent, MarqueeItem } from "@/shared/components/ui/marquee";
import { TECH_STACK_ITEMS } from "@/shared/data/landing-data";
import { cn } from "@/shared/lib/utils";

export function TechStackMarquee() {
  return (
    <div className="flex flex-col items-center gap-4">
      <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        Dibangun dengan tech stack modern
      </span>

      <Marquee autoFill speed={38} spacing="16px" className="py-1">
        <MarqueeContent>
          {TECH_STACK_ITEMS.map((tech) => (
            <MarqueeItem key={tech.name} className="w-auto">
              <div className="flex h-24 w-56 items-center justify-center gap-3 rounded-2xl border border-border/70 bg-card/85 px-6 text-muted-foreground transition-colors duration-200 hover:border-border hover:text-foreground dark:bg-card/60 sm:h-28 sm:w-64">
                <svg
                  role="img"
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-6 shrink-0 fill-current"
                >
                  <path d={tech.icon.path} />
                </svg>
                <span
                  className={cn(
                    "truncate text-lg font-semibold tracking-[-0.02em]",
                    tech.wordmarkClassName
                  )}
                >
                  {tech.name}
                </span>
              </div>
            </MarqueeItem>
          ))}
        </MarqueeContent>
      </Marquee>
    </div>
  );
}
