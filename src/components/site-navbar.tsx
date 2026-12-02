"use client";

import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { StarIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { siGithub } from "simple-icons";

interface SiteNavbarProps {
  activePath?: "/" | "/tools" | "/downloader";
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
      <div className="mx-auto flex h-16 w-full max-w-full items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandLogo size={18} />
          <span className="text-lg font-medium tracking-tight text-foreground">
            YoTools
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
          <Link href="/#tentang" className="transition-colors hover:text-foreground">
            Tentang
          </Link>
          <Link
            href="/tools"
            className={
              activePath === "/tools"
                ? "text-foreground"
                : "transition-colors hover:text-foreground"
            }
          >
            Katalog
          </Link>
          <Link href="/#kategori" className="transition-colors hover:text-foreground">
            Kategori
          </Link>
          <Link href="/#cara-kerja" className="transition-colors hover:text-foreground">
            Cara Kerja
          </Link>
          <Link href="/#faq" className="transition-colors hover:text-foreground">
            FAQ
          </Link>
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
                <StarIcon className="size-3 fill-current text-amber-500" />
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