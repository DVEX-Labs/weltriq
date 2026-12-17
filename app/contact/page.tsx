import React from "react";
import { pageMetadata } from "@/lib/seo";
import { ContactHero } from "@/components/sections/contact/ContactHero";
import { ContactEnquiry } from "@/components/sections/contact/ContactEnquiry";
import { ContactDirectInfo } from "@/components/sections/contact/ContactDirectInfo";

export const metadata = pageMetadata(
  "/contact",
  "Contact Us | WELTRIQ Roofing Solutions",
  "Get in touch with WELTRIQ - Kerala's trusted roofing solutions partner. Contact us for site inspection and roofing quotations.",
);

export default function ContactPage() {
  return (
    <main className="w-full">
      {/* 01. Contact Hero */}
      <ContactHero />

      {/* 02. Enquiry Section (Form) */}
      <ContactEnquiry />

      {/* 03. Unified Direct Contact & Office Location (Cards + Interactive Map) */}
      <ContactDirectInfo />
    </main>
  );
}
