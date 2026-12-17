"use client";

import React from "react";
import { getImageProps } from "next/image";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { useInspectionModal } from "@/components/providers/InspectionModalProvider";
import { ArrowRight } from "lucide-react";

const imageOptions = {
  alt: "WELTRIQ Kerala Architectural Roofing Solutions",
  fill: true,
  sizes: "100vw",
  loading: "eager",
  fetchPriority: "high",
} as const;
const mobile = getImageProps({ ...imageOptions, src: "/images/hero/hero-mobile.png" });
const desktop = getImageProps({ ...imageOptions, src: "/images/hero/hero.png" });

export function HomeHeroScroll() {
  const { openModal } = useInspectionModal();
  return (
    <section className="relative w-full min-h-[85dvh] sm:min-h-[90vh] lg:min-h-screen flex items-center justify-center overflow-hidden bg-black pt-24 sm:pt-28 pb-14 sm:pb-16 lg:py-24">
      {/* Background Hero Image with Priority Loading */}
      <div className="absolute inset-0 z-0">
        <link rel="preload" as="image" media="(width < 64rem)" imageSrcSet={mobile.props.srcSet} imageSizes="100vw" fetchPriority="high" />
        <link rel="preload" as="image" media="(min-width: 64rem)" imageSrcSet={desktop.props.srcSet} imageSizes="100vw" fetchPriority="high" />
        <picture>
          <source media="(min-width: 64rem)" srcSet={desktop.props.srcSet} sizes="100vw" />
          <img
            {...mobile.props}
            alt={imageOptions.alt}
            className="object-cover object-[center_30%] sm:object-[center_38%] lg:object-[center_32%] transform scale-100 animate-in fade-in duration-1000"
          />
        </picture>

        {/* Realistic Twilight Lighting Overlays — Preserves open sky vibrancy, uncrops villa, and ensures crisp white text legibility */}
        {/* 1. Subtle top scrim for navbar navigation icons */}
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-black/60 via-black/20 to-transparent pointer-events-none" />

        {/* 2. Soft atmospheric dusk glow connecting zenith to warm horizon without darkening colors */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/20 via-transparent to-black/70 pointer-events-none" />

        {/* 3. Centered radial text-contrast veil: keeps white typography sharp while leaving sky and house open and luminous */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_42%,rgba(10,17,40,0.52)_0%,rgba(10,17,40,0.18)_55%,transparent_100%)] pointer-events-none" />

        {/* 4. Bottom seamless transition to section below */}
        <div className="absolute bottom-0 inset-x-0 h-36 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none" />
      </div>

      {/* Hero Content Overlay */}
      <div className="relative z-10 w-full flex flex-col justify-center items-center text-center px-4">
        <Container className="w-full">
          <div className="max-w-5xl mx-auto space-y-5 sm:space-y-6 md:space-y-8 flex flex-col items-center">

            {/* Main Headline with Staggered Kinetic Mask Reveal */}
            <h1 className="max-w-5xl text-[clamp(2rem,7.2vw,2.75rem)] sm:text-5xl md:text-6xl lg:text-[clamp(3rem,5vw,5.25rem)] font-display uppercase leading-[1.04] sm:leading-[1.0] md:leading-[0.98] tracking-tight text-white text-balance drop-shadow-2xl">
              <span className="block overflow-hidden py-1">
                <span
                  className="hero-line"
                >
                  Kerala&apos;s
                </span>
              </span>
              <span className="block overflow-hidden py-1">
                <span
                  className="hero-line hero-second"
                >
                  Trusted Roofing
                </span>
              </span>
              <span className="block overflow-hidden pt-1 pb-2 sm:pb-3">
                <span
                  className="hero-line hero-third"
                >
                  Solutions{" "}
                  <span className="relative inline-block whitespace-nowrap">
                    Partner
                    {/* Refined Bold Calligraphic Ribbon Underline — Proportional to Bakbak One font weight */}
                    <svg
                      viewBox="0 0 260 22"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      preserveAspectRatio="none"
                      className="absolute -bottom-1.5 sm:-bottom-2 md:-bottom-2.5 left-0 w-full h-[12px] sm:h-[15px] md:h-[18px] pointer-events-none drop-shadow-[0_3px_10px_rgba(255,198,39,0.55)] overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="hero-swoosh-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#FFE066" />
                          <stop offset="40%" stopColor="#FFC627" />
                          <stop offset="100%" stopColor="#FFA500" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 3 13 C 55 18, 155 19, 256 6 C 258 5.5, 259 7, 257 8 C 170 21, 60 20, 1 14.5 C -0.5 14, 0.5 12.8, 3 13 Z"
                        fill="url(#hero-swoosh-gradient)"
                        className="hero-ribbon origin-left"
                      />
                    </svg>
                  </span>
                </span>
              </span>
            </h1>

            {/* Single Primary CTA with Staggered Entrance */}
            <div
              className="hero-action pt-2 flex justify-center"
            >
              <Button
                variant="primary"
                size="lg"
                onClick={() => openModal("General Site Inspection")}
                className="group cursor-pointer shadow-xl hover:shadow-brand-yellow/20"
              >
                <span className="flex items-center gap-2">
                  Book Site Inspection
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
            </div>

          </div>
        </Container>
      </div>
    </section>
  );
}
