import type { Metadata } from "next";

export const SITE_URL = "https://www.weltriq.in";
export const SOCIAL_PROFILES = {
  Instagram: "https://www.instagram.com/weltriq/",
  LinkedIn: "https://www.linkedin.com/company/weltriq-roofing-solutions/",
} as const;
export const BUSINESS_ID = SITE_URL + "/#business";
export const LOGO = SITE_URL + "/images/logo/weltriq-logo.png";
export const PREVIEW = {
  url: SITE_URL + "/images/weltriq-roofing.png",
  width: 1200,
  height: 630,
  alt: "WELTRIQ Roofing Solutions and a terracotta-coloured roof in Kerala",
};

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  image: { url: string; alt: string } = PREVIEW,
): Metadata {
  const url = new URL(path, SITE_URL).href;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "WELTRIQ",
      title,
      description,
      url,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
