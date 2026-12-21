"use client";

import { createContext, useContext } from "react";
import type { CompanyInfo } from "@/lib/company/types";

const ContactContext = createContext<CompanyInfo | null>(null);
export const ContactProvider = ContactContext.Provider;

export function useContactInfo() {
  const info = useContext(ContactContext);
  if (!info) throw new Error("ContactProvider is missing");
  return info;
}
