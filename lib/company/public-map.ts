import type { CompanyInfo } from "./types";

// Use the verified place instead of asking Maps to spell-correct a business search.
const profile = "https://www.google.com/maps/place/WELTRIQ+%7C+Roofing+Solution/@10.7783764,76.62646,17z/data=!3m1!4b1!4m6!3m5!1s0xaf38a29df1d5ad1b:0xa53d85afcbfbce4e!8m2!3d10.7783764!4d76.62646!16s%2Fg%2F11_0llhx30";
const legacySearch = "https://maps.google.com/?q=Weltriq+Roofing+Palakkad+Kerala";

export function publicMap(info: CompanyInfo): CompanyInfo {
  // Respect a relocation or a specific link saved by the administrator.
  if (info.address.trim() !== "2nd Mile, Mepparambu, Palakkad, Kerala 678006") return info;
  if (info.mapDirectionsUrl && info.mapDirectionsUrl !== legacySearch && info.mapDirectionsUrl !== profile) return info;
  const oldAreaMap = info.mapEmbedUrl?.includes("0x6b8207198d067fa2");
  return {
    ...info,
    mapDirectionsUrl: profile,
    mapEmbedUrl: !info.mapEmbedUrl || oldAreaMap || info.mapEmbedUrl === "https://maps.google.com/maps?q=10.7783764,76.62646&z=17&output=embed"
      ? "https://maps.google.com/maps?cid=11906819979925507662&z=18&output=embed"
      : info.mapEmbedUrl,
  };
}
