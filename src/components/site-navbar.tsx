import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

interface SiteNavbarProps {
  activePath?: "/" | "/tools" | "/downloader";
}

export function SiteNavbar({ activePath = "/" }: SiteNavbarProps) {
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
          <ThemeToggle />
          {activePath === "/tools" ? (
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
              render={<Link href="/tools" />}
              nativeButton={false}
            >
              Jelajahi Tools
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
