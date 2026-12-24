"use client";

import { BrandLogo } from "@/shared/components/layout/brand-logo";
import { ThemeToggle } from "@/shared/components/layout/theme-toggle";
import { Button } from "@/shared/components/ui/button";
import { SITE_NAV_LINKS } from "@/shared/data/site-navigation";
import { cn } from "@/shared/lib/utils";
import { StarIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { siGithub } from "simple-icons";

interface SiteNavbarProps {
  activePath?: string;
  githubRepo?: string;
  initialStars?: number;
}

const DEFAULT_GITHUB_REPO = "vergiLgood1/yotools";

function formatStarCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(count >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`;
  }
  return new Intl.NumberFormat("en-US").format(count);
}

export function SiteNavbar({
  activePath = "/",
  githubRepo = DEFAULT_GITHUB_REPO,
  initialStars,
}: SiteNavbarProps) {
  const [stars, setStars] = useState<number | null>(initialStars ?? null);

  useEffect(() => {
    let active = true;

    async function fetchStars() {
      try {
        const res = await fetch(
          `https://api.github.com/repos/${githubRepo}`,
          { headers: { Accept: "application/vnd.github+json" } }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { stargazers_count?: number };
        if (active && typeof data.stargazers_count === "number") {
          setStars(data.stargazers_count);
        }
      } catch {
        // Biarkan tetap menampilkan initialStars atau ikon tanpa angka jika gagal
      }
    }

    fetchStars();
    return () => {
      active = false;
    };
  }, [githubRepo]);

  const githubUrl = `https://github.com/${githubRepo}`;

  return (
    <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>
      <div className="mx-auto flex h-16 w-full max-w-full items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandLogo size={18} />
          <span className="text-lg font-medium tracking-tight text-foreground">
            YoTools
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex"
        >
          {SITE_NAV_LINKS.map((item) => {
            const isActive = activePath === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "transition-colors hover:text-foreground",
                  isActive && "text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 rounded-xl px-3"
            render={
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Buka repositori di GitHub"
              />
            }
            nativeButton={false}
          >
            <svg
              role="img"
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-3.5 shrink-0 fill-current"
            >
              <path d={siGithub.path} />
            </svg>
            <span className="hidden sm:inline">GitHub</span>
            {stars !== null && (
              <span className="inline-flex items-center gap-1 border-l border-border/80 pl-2 font-mono text-[11px] font-medium tabular-nums text-foreground">
                <StarIcon
                  aria-hidden="true"
                  className="size-3 fill-current text-amber-500"
                />
                {formatStarCount(stars)}
              </span>
            )}
          </Button>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}