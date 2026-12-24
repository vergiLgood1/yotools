import { BrandLogo } from "@/shared/components/layout/brand-logo";
import { Button } from "@/shared/components/ui/button";
import { SITE_NAV_LINKS } from "@/shared/data/site-navigation";
import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <div className="w-full max-w-full px-4 pb-4 sm:px-8 sm:pb-6">
      <footer className="relative flex min-h-[540px] w-full max-w-full overflow-hidden rounded-[28px] border border-border/60 bg-[#fff4d6] dark:bg-[#1c1916] sm:rounded-[40px] lg:min-h-[calc(100svh-5.5rem)]">
        <Image
          src="/images/footer-fantasy.jpg"
          alt=""
          aria-hidden="true"
          fill
          className="object-cover object-bottom"
          sizes="100vw"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#fff4d6] via-[#fff4d6]/85 via-55% to-black/60 dark:from-[#1c1916] dark:via-[#1c1916]/85 dark:to-black/75" />

        <div className="relative flex w-full max-w-full flex-1 flex-col justify-between px-6 pt-10 pb-6 sm:px-10 sm:pt-12 sm:pb-7 lg:px-12 lg:pt-14">
          <div className="flex flex-col items-center gap-5 text-center">
            <div className="flex items-center gap-2">
              <BrandLogo size={16} />
              <span className="text-base font-medium tracking-tight text-foreground">
                YoTools
              </span>
            </div>

            <h2 className="max-w-2xl text-4xl font-medium leading-[1.08] tracking-[-0.04em] text-foreground sm:text-5xl lg:text-[60px]">
              Satu ruang kerja untuk
              <br />
              semua kebutuhan{" "}
              <span className="font-serif italic font-medium text-brand-espresso">
                digital.
              </span>
            </h2>

            <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              Jelajahi direktori perkakas YoTools yang terus berkembang —
              ringan, privat, dan siap pakai kapan saja.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button
                size="lg"
                className="rounded-xl px-6"
                render={<Link href="/tools" />}
                nativeButton={false}
              >
                Jelajahi Katalog Tools
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="rounded-xl border-border/80 bg-card px-6 hover:bg-card/90"
                render={<Link href="/downloader" />}
                nativeButton={false}
              >
                Buka Downloader
              </Button>
            </div>
          </div>

          <div className="mx-auto mt-10 grid w-full max-w-xl grid-cols-3 gap-6 text-xs sm:mt-12 sm:gap-10 sm:text-sm">
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-medium text-muted-foreground">
                Navigasi
              </span>
              <div className="flex flex-col gap-2 font-medium text-foreground">
                {SITE_NAV_LINKS.filter((item) => item.href !== "/#cara-kerja").map(
                  (item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="hover:underline"
                    >
                      {item.footerLabel ?? item.label}
                    </Link>
                  )
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-medium text-muted-foreground">
                Kategori
              </span>
              <div className="flex flex-col gap-2 font-medium text-foreground">
                <Link href="/downloader" className="hover:underline">
                  Media &amp; Video
                </Link>
                <Link href="/image-optimizer" className="hover:underline">
                  Gambar &amp; Desain
                </Link>
                <Link href="/pdf-toolkit" className="hover:underline">
                  Dokumen &amp; PDF
                </Link>
                <Link href="/qr" className="hover:underline">
                  Tautan &amp; QR
                </Link>
                <Link href="/json" className="hover:underline">
                  Teks &amp; Developer
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-medium text-muted-foreground">
                Info
              </span>
              <div className="flex flex-col gap-2 font-medium text-foreground">
                <Link href="/#cara-kerja" className="hover:underline">
                  Cara Kerja
                </Link>
                <Link href="/#faq" className="hover:underline">
                  Privasi Data
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-2 text-xs text-white/90 drop-shadow-xs sm:mt-16 sm:flex-row sm:items-center">
            <span>© 2026 YoTools. All rights reserved.</span>
            <span className="font-mono">
              Created by{" "}
              <span className="font-bold text-white underline underline-offset-4">
                Yodev
              </span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
