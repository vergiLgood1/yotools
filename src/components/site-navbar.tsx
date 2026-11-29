import Link from "next/link";
import { RadioIcon } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

interface SiteNavbarProps {
  activePath?: "/" | "/downloader";
}

export function SiteNavbar({ activePath = "/" }: SiteNavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-full items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <RadioIcon className="size-4" />
          </div>
          <span className="text-lg font-medium tracking-tight text-foreground">
            YoTools
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
          <Link href="/#tools" className="transition-colors hover:text-foreground">
            Tools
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
          <ThemeToggle />
          {activePath === "/downloader" ? (
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl px-4"
              render={<Link href="/" />}
              nativeButton={false}
            >
              Beranda
            </Button>
          ) : (
            <Button
              size="sm"
              className="rounded-xl px-4"
              render={<Link href="/downloader" />}
              nativeButton={false}
            >
              Buka Downloader
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
