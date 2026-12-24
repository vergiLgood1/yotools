import type { Metadata } from "next";
import { JsonLd } from "@/shared/components/layout/json-ld";
import { AboutSection } from "@/features/landing/components/about-section";
import { AnalyticsShowcaseSection } from "@/features/landing/components/analytics-showcase-section";
import { CategoryShowcase } from "@/features/landing/components/category-showcase";
import { FaqSection } from "@/features/landing/components/faq-section";
import { HeroSection } from "@/features/landing/components/hero-section";
import { HowItWorksSection } from "@/features/landing/components/how-it-works-section";
import { TestimonialsMarqueeSection } from "@/features/landing/components/testimonials-section";
import { ToolsCatalogSection } from "@/features/landing/components/tools-catalog-section";
import { SiteFooter } from "@/shared/components/layout/site-footer";
import { SiteNavbar } from "@/shared/components/layout/site-navbar";
import { getSiteUrl } from "@/shared/lib/site-url";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
    title: "YoTools — Kumpulan Utilitas Web Cepat & Praktis",
    description:
      "Platform utilitas web modern untuk mengunduh media sosial, mengolah audio, gambar, dan berbagai kebutuhan digital dalam satu tempat.",
  },
  twitter: {
    title: "YoTools — Kumpulan Utilitas Web Cepat & Praktis",
    description:
      "Platform utilitas web modern untuk mengunduh media sosial, mengolah audio, gambar, dan berbagai kebutuhan digital dalam satu tempat.",
  },
};

export default function LandingPage() {
  const siteUrl = getSiteUrl();
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "YoTools",
      url: siteUrl,
      inLanguage: "id-ID",
      description:
        "Platform utilitas web modern untuk mengunduh media sosial, mengolah audio, gambar, dan berbagai kebutuhan digital dalam satu tempat.",
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/tools?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "YoTools",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      url: siteUrl,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "IDR",
      },
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd data={structuredData} />
      <SiteNavbar activePath="/" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex w-full flex-1 flex-col gap-24 outline-none sm:gap-32 lg:gap-40"
      >
        <HeroSection />

        <div className="mx-auto flex w-full max-w-6xl flex-col gap-24 px-4 sm:gap-32 sm:px-6 lg:gap-40">
          <AboutSection />
          <ToolsCatalogSection />
          <AnalyticsShowcaseSection />
        </div>

        <div className="w-full max-w-full px-4 sm:px-8">
          <CategoryShowcase />
        </div>

        <div className="mx-auto flex w-full max-w-6xl flex-col gap-24 px-4 sm:gap-32 sm:px-6 lg:gap-40">
          <HowItWorksSection />
          <TestimonialsMarqueeSection />
          <FaqSection />
        </div>

        <SiteFooter />
      </main>
    </div>
  );
}
