import { BUSINESS_ID, LOGO, SITE_URL } from "@/lib/seo";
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
  "image": LOGO,
  "logo": LOGO,
  "@id": BUSINESS_ID,
  "url": SITE_URL + "/",
  "telephone": ["+918136983928", "+919747506015"],
  "email": "weltriq@gmail.com",
  "priceRange": "₹₹",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "2nd Mile, Mepparambu",
    "addressLocality": "Palakkad",
    "addressRegion": "Kerala",
    "postalCode": "678006",
    "addressCountry": "IN",
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 10.7867,
    "longitude": 76.6548,
  },
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      "opens": "08:30",
      "closes": "18:30",
    },
  ],
  "areaServed": [
    { "@type": "State", "name": "Kerala" },
    { "@type": "City", "name": "Palakkad" },
    { "@type": "City", "name": "Thrissur" },
    { "@type": "City", "name": "Ernakulam" },
    { "@type": "City", "name": "Kozhikode" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans overflow-x-clip" suppressHydrationWarning>
        <SmoothScrollProvider>
          <ToastProvider>
            <InspectionModalProvider>
              <PublicSiteChrome>
                {children}
              </PublicSiteChrome>
            </InspectionModalProvider>
          </ToastProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
