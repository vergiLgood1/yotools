import type { ReactNode } from "react";
import { JsonLd } from "@/shared/components/layout/json-ld";
import { SiteFooter } from "@/shared/components/layout/site-footer";
import { SiteNavbar } from "@/shared/components/layout/site-navbar";
import { getSiteUrl } from "@/shared/lib/site-url";

interface ToolPageShellProps {
  path: string;
  badgeLabel: string;
  titlePrefix: string;
  titleAccent: string;
  description: string;
  appName: string;
  applicationCategory?: string;
  children: ReactNode;
}

export function ToolPageShell({
  path,
  badgeLabel,
  titlePrefix,
  titleAccent,
  description,
  appName,
  applicationCategory = "UtilitiesApplication",
  children,
}: ToolPageShellProps) {
  const siteUrl = getSiteUrl();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: appName,
    url: `${siteUrl}${path}`,
    applicationCategory,
    operatingSystem: "Web",
    inLanguage: "id-ID",
    description,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "IDR",
    },
  };

  return (
    <div className="flex min-h-screen flex-col studio-grid-bg">
      <JsonLd data={structuredData} />
      <SiteNavbar activePath={path} />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-16 outline-none sm:px-6 sm:py-20"
      >
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-3 lg:col-span-8">
            <div className="inline-flex w-fit items-center gap-2 rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-brand-espresso"
              />
              {badgeLabel}
            </div>
            <h1 className="text-3xl font-medium tracking-[-0.04em] sm:text-5xl">
              {titlePrefix}{" "}
              <span className="font-serif italic font-medium text-brand-espresso">
                {titleAccent}
              </span>
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground lg:col-span-4">
            {description}
          </p>
        </section>

        {children}
      </main>

      <SiteFooter />
    </div>
  );
}
