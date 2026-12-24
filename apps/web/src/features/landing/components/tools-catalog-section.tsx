import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { TOOLS_CATALOG } from "@/shared/data/tools-catalog";

export function ToolsCatalogSection() {
  return (
    <section id="tools" className="flex flex-col gap-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="inline-flex items-center rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-brand-espresso">
          Katalog Tools
        </span>
        <h2 className="max-w-2xl text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
          Semua perkakas dalam{" "}
          <span className="font-serif italic text-brand-espresso">
            satu direktori.
          </span>
        </h2>
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Pilih utilitas yang Anda butuhkan. Modul baru ditambahkan secara
          bertahap dengan standar antarmuka yang sama.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {TOOLS_CATALOG.map((tool) => (
          <div
            key={tool.title}
            className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-6 transition-shadow hover:shadow-sm sm:p-7"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-brand-espresso">
                  <tool.icon className="size-5" />
                </div>
                <Badge
                  variant={tool.status === "Aktif" ? "default" : "secondary"}
                  className="rounded-lg"
                >
                  {tool.status}
                </Badge>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {tool.category}
                </span>
                <h3 className="text-xl font-medium tracking-[-0.02em] text-foreground">
                  {tool.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {tool.description}
                </p>
              </div>
            </div>

            {tool.href ? (
              <Button
                className="w-fit rounded-xl px-5"
                render={<Link href={tool.href} />}
                nativeButton={false}
              >
                Buka Tool
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            ) : (
              <span className="text-xs font-medium text-muted-foreground">
                Masuk dalam roadmap rilis berikutnya
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-center pt-2">
        <Button
          variant="outline"
          size="lg"
          className="rounded-xl px-6"
          render={<Link href="/tools" />}
          nativeButton={false}
        >
          Buka Direktori Lengkap (/tools)
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </section>
  );
}
