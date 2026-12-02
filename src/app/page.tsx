import { AboutSection } from "@/components/landing/about-section";
import { CategoryShowcase } from "@/components/landing/category-showcase";
import { FaqSection } from "@/components/landing/faq-section";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { TestimonialsMarqueeSection } from "@/components/landing/testimonials-section";
import { ToolsCatalogSection } from "@/components/landing/tools-catalog-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavbar } from "@/components/site-navbar";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteNavbar activePath="/" />

      <main className="flex w-full flex-1 flex-col gap-20 sm:gap-28">
        <HeroSection />

        <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 sm:gap-28 sm:px-6">
          <AboutSection />
          <ToolsCatalogSection />
        </div>

        <div className="w-full max-w-full px-4 sm:px-8">
          <CategoryShowcase />
        </div>

        <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 sm:gap-28 sm:px-6">
          <HowItWorksSection />
          <TestimonialsMarqueeSection />
          <FaqSection />
        </div>

        <SiteFooter />
      </main>
    </div>
  );
}
