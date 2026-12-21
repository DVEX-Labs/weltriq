import { BUSINESS_ID, SITE_URL, pageMetadata } from "@/lib/seo";
import React from "react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { HomeHeroScroll } from "@/components/sections/HomeHeroScroll";
import { ServicesShowcase } from "@/components/sections/services/ServicesShowcase";
import { homeServices } from "@/data/services";
import { Process } from "@/components/sections/Process";
import { WhyWeltriq } from "@/components/sections/WhyWeltriq";
import { WeltriqPromise } from "@/components/sections/WeltriqPromise";
import { AboutPreview } from "@/components/sections/AboutPreview";

import { FinalCTA } from "@/components/sections/FinalCTA";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata(
  "/",
  "WELTRIQ | Roofing Contractor in Palakkad, Kerala",
  "WELTRIQ Roofing Solutions manages residential, commercial and industrial roofing projects across Kerala, from site inspection to installation and renovation.",
);

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": SITE_URL + "/#website",
  url: SITE_URL + "/",
  name: "WELTRIQ",
  alternateName: "WELTRIQ Roofing Solutions",
  publisher: { "@id": BUSINESS_ID },
};

export default function HomePage() {
  return (
    <main className="w-full">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} />
      {/* 1. Hero — Pinned interactive frame-scrub scroll animation */}
      <HomeHeroScroll />

      {/* Trust / Positioning Statement */}
      <Section className="bg-brand-island-spice border-b border-brand-navy/5 py-12 md:py-16">
        <Container>
          <div className="max-w-4xl mx-auto text-center space-y-5">
            <h2 className="text-3xl md:text-4xl font-display uppercase text-brand-navy leading-tight">
              Quality Workmanship. <br /> Professional Execution.
            </h2>
            <p className="text-lg text-brand-navy/80 text-balance mx-auto">
                WELTRIQ Roofing Solutions in Palakkad manages roofing projects across Kerala, from planning to installation.
            </p>
          </div>
        </Container>
      </Section>

      <WhyWeltriq />
      <ServicesShowcase services={homeServices} showViewAll />
      <Process />
      <WeltriqPromise />
      <AboutPreview />
      <FinalCTA />
    </main>
  );
}
