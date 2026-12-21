import { ContactProvider } from "@/data/contact";
import { readCompanyInfo } from "@/lib/company/db";
import { publicMap } from "@/lib/company/public-map";
import { BUSINESS_ID, LOGO, SITE_URL, SOCIAL_PROFILES } from "@/lib/seo";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { PublicSiteChrome } from "@/components/layout/PublicSiteChrome";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { InspectionModalProvider } from "@/components/providers/InspectionModalProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";

const bakbakOne = localFont({
  src: "./fonts/Bakbak_One/BakbakOne-Regular.woff2",
  variable: "--font-bakbak-one",
  weight: "400",
  style: "normal",
});

const garet = localFont({
  src: [
    {
      path: "./fonts/garet/Garet-Book.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/garet/Garet-Heavy.woff2",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-garet",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "WELTRIQ | Kerala's Trusted Roofing Solutions Partner",
    template: "%s | WELTRIQ Roofing Solutions",
  },
  description:
    "Kerala's Trusted Roofing Solutions Partner. Professionally managed residential, commercial, and industrial roofing projects with single-point accountability.",
  keywords: [
    "Roofing Kerala",
    "Roofing Contractor Palakkad",
    "Kerala Villa Roofing",
    "Truss Work Kerala",
    "Clay Tile Roofing Kerala",
    "Metal Roofing Kerala",
    "Shingles Roofing Kerala",
    "Stone Coated Roofing Kerala",
    "Ceramic Roofing Kerala",
    "Polycarbonate Roofing Kerala",
    "UPVC Roofing Kerala",
    "Roof Renovation Kerala",
    "Weltriq Roofing Solutions",
  ],
  authors: [{ name: "WELTRIQ Roofing Solutions" }],
  creator: "WELTRIQ",
  publisher: "WELTRIQ",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "RoofingContractor",
  "name": "WELTRIQ Roofing Solutions",
  "alternateName": "WELTRIQ",
  "sameAs": Object.values(SOCIAL_PROFILES),
  "image": LOGO,
  "logo": LOGO,
  "@id": BUSINESS_ID,
  "url": SITE_URL + "/",
  "priceRange": "₹₹",
  "areaServed": [
    { "@type": "State", "name": "Kerala" },
    { "@type": "City", "name": "Palakkad" },
    { "@type": "City", "name": "Thrissur" },
    { "@type": "City", "name": "Ernakulam" },
    { "@type": "City", "name": "Kozhikode" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const info = publicMap(await readCompanyInfo());
  const hours = /^Mon\s*[–-]\s*Sat:\s*(\d{1,2}):(\d{2})\s*(AM|PM)\s*[–-]\s*(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(info.workingHours);
  const time = (hour: string, minute: string, period: string) =>
    String(Number(hour) % 12 + (period.toUpperCase() === "PM" ? 12 : 0)).padStart(2, "0") + ":" + minute;
  const schema = {
    ...localBusinessSchema,
    name: info.companyName,
    telephone: [info.phone, info.phoneSecondary].filter(Boolean),
    email: info.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: info.address,
      addressLocality: info.city,
      addressRegion: info.state,
      postalCode: info.pincode,
      addressCountry: "IN",
    },
    hasMap: info.mapDirectionsUrl || undefined,
    openingHoursSpecification: hours ? [{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: time(hours[1], hours[2], hours[3]),
      closes: time(hours[4], hours[5], hours[6]),
    }] : undefined,
  };
  return (
    <html lang="en" className={`${bakbakOne.variable} ${garet.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-KMN8F7SM"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans overflow-x-clip" suppressHydrationWarning>
        <ContactProvider value={info}>
        <SmoothScrollProvider>
          <ToastProvider>
            <InspectionModalProvider>
              <PublicSiteChrome>
                {children}
              </PublicSiteChrome>
            </InspectionModalProvider>
          </ToastProvider>
        </SmoothScrollProvider>
        </ContactProvider>
      </body>
    </html>
  );
}
