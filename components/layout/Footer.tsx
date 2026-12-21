"use client";

import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { useContactInfo } from "@/data/contact";
import { SOCIAL_PROFILES } from "@/lib/seo";

const socialIcons = {
  Instagram: (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="20" height="20" rx="6" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="18" cy="6" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  ),
  LinkedIn: (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <rect x="2" y="2" width="20" height="20" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="7" cy="7" r="1.5" />
      <path d="M5.65 10h2.7v8.5h-2.7zM10 10h2.6v1.15a3.1 3.1 0 0 1 2.8-1.4c2.4 0 3.3 1.55 3.3 4v4.75H16V14c0-1.3-.4-1.95-1.5-1.95s-1.8.8-1.8 2.15v4.3H10z" />
    </svg>
  ),
};

export function Footer() {
  const contactInfo = useContactInfo();
  return (
    <footer className="bg-brand-navy text-brand-white border-t border-brand-white/10">
      <Container className="py-14 md:py-16">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-10 lg:gap-12 pb-12 border-b border-brand-white/10">

          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1 lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow rounded-xl">
              <div className="bg-brand-white px-3.5 py-2 rounded-md inline-block shadow-sm group-hover:bg-white/95 transition-colors">
                <Image
                  src="/logo/weltriq-logo.svg"
                  alt="WELTRIQ - Professional Roofing Solutions"
                  width={220}
                  height={54}
                  className="h-10 sm:h-12 w-auto object-contain"
                />
              </div>
            </Link>

            <p className="text-sm text-brand-white/60 max-w-sm leading-relaxed font-sans">
              Professionally managed roofing across Kerala. One accountable partner from planning to handover.
            </p>
            <div className="flex gap-1 -ml-2">
              {(Object.keys(SOCIAL_PROFILES) as Array<keyof typeof SOCIAL_PROFILES>).map((platform) => (
                <a
                  key={platform}
                  href={SOCIAL_PROFILES[platform]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WELTRIQ on ${platform} (opens in a new tab)`}
                  className="inline-flex size-10 items-center justify-center rounded-md text-brand-white/75 transition-colors hover:text-brand-yellow focus-visible:ring-2 focus-visible:ring-brand-yellow"
                >
                  {socialIcons[platform]}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-3.5">
            <span className="text-[11px] font-display uppercase tracking-[0.18em] text-brand-white/40 block">
              Pages
            </span>
            <ul className="space-y-2 text-sm text-brand-white/65 font-sans">
              <li>
                <Link href="/" className="hover:text-brand-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-brand-white transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-brand-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-brand-white transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-brand-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Solutions */}
          <div className="space-y-3.5">
            <span className="text-[11px] font-display uppercase tracking-[0.18em] text-brand-white/40 block">
              Solutions
            </span>
            <ul className="space-y-2 text-sm text-brand-white/65 font-sans">
              <li>
                <Link href="/services#service-card-clay-tile" className="hover:text-brand-white transition-colors">
                  Clay Tile Roofing
                </Link>
              </li>
              <li>
                <Link href="/services#service-card-metal" className="hover:text-brand-white transition-colors">
                  Metal Roofing
                </Link>
              </li>
              <li>
                <Link href="/services#service-card-shingles" className="hover:text-brand-white transition-colors">
                  Shingles Roofing
                </Link>
              </li>
              <li>
                <Link href="/services#service-card-stone-coated" className="hover:text-brand-white transition-colors">
                  Stone Coated Roofing
                </Link>
              </li>
              <li>
                <Link href="/services#service-card-renovation" className="hover:text-brand-white transition-colors">
                  Roof Renovation
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 md:col-span-1 space-y-3.5">
            <span className="text-[11px] font-display uppercase tracking-[0.18em] text-brand-white/40 block">
              Contact
            </span>
            <ul className="space-y-2 text-sm text-brand-white/65 font-sans">
              <li className="text-brand-white/50 leading-relaxed">
                {contactInfo.address}
              </li>
              <li>{contactInfo.workingHours}</li>
              <li>
                <a href={`tel:${contactInfo.phone.replace(/\s+/g, '')}`} className="hover:text-brand-white transition-colors">
                  {contactInfo.phone}
                </a>
              </li>
              <li>
                <a href={`tel:${contactInfo.phoneSecondary.replace(/\s+/g, '')}`} className="hover:text-brand-white transition-colors">
                  {contactInfo.phoneSecondary}
                </a>
              </li>
              <li>
                <a href={`mailto:${contactInfo.email}`} className="hover:text-brand-white transition-colors">
                  {contactInfo.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-brand-white/40 font-sans">
          <p>© {new Date().getFullYear()} WELTRIQ. All rights reserved.</p>
          <p>Palakkad, Kerala, India</p>
        </div>
      </Container>
    </footer>
  );
}
