"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  List,
  Share2,
  Link2,
  MessageSquare,
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  MapPin,
  FileText,
} from "lucide-react";
import { BlogHeading } from "@/lib/blog/config";
import { useInspectionModal } from "@/components/providers/InspectionModalProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { contactInfo } from "@/data/contact";

interface BlogSidebarActionsProps {
  headings: BlogHeading[];
  articleTitle: string;
  articleCategory: string;
  articleUrl: string;
  mode?: "sidebar" | "mobile-toc";
}

export function BlogSidebarActions({
  headings,
  articleTitle,
  articleCategory,
  articleUrl,
  mode = "sidebar",
}: BlogSidebarActionsProps) {
  const { openModal } = useInspectionModal();
  const toast = useToast();
  const [activeId, setActiveId] = useState<string>(headings[0]?.id || "");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Track which heading is currently in view
  useEffect(() => {
    if (headings.length === 0 || mode !== "sidebar") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target?.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-48px 0px -65% 0px", threshold: 0.1 }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings, mode]);

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveId(id);
      setMobileOpen(false);
    }
  };

  const handleCopyLink = async () => {
    const shareTarget = typeof window !== "undefined" ? window.location.href : articleUrl;
    try {
      await navigator.clipboard.writeText(shareTarget);
      toast.success("Link Copied", "Article link copied to your clipboard.");
    } catch {
      toast.error("Copy Failed", "Please copy the link from your browser address bar.");
    }
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${articleTitle} — WELTRIQ Roofing Guide\n${articleUrl}`
  )}`;

  const whatsappConsultUrl = `https://wa.me/${contactInfo.whatsappNumber || "918136983928"}?text=${encodeURIComponent(
    `Hello WELTRIQ Team, I just read "${articleTitle}" and would like a roofing consultation.`
  )}`;

  // Mobile collapsible TOC pill above article body
  if (mode === "mobile-toc") {
    if (headings.length === 0) return null;

    return (
      <div className="lg:hidden mb-6 rounded-2xl bg-brand-white border border-brand-navy/10 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left cursor-pointer"
        >
          <span className="flex items-center gap-2 text-xs font-display uppercase tracking-wider font-bold text-brand-navy">
            <List className="w-4 h-4 text-brand-yellow stroke-[2.4]" />
            <span>In This Article ({headings.length})</span>
          </span>
          <ChevronDown
            className={`w-4 h-4 text-brand-navy/60 transition-transform duration-200 ${
              mobileOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {mobileOpen && (
          <nav
            aria-label="Table of contents"
            className="px-5 pb-4 pt-1 border-t border-brand-navy/8 space-y-1.5"
          >
            {headings.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => scrollToHeading(h.id)}
                className={`block w-full text-left text-xs font-sans py-1.5 transition-colors cursor-pointer ${
                  h.level === 3 ? "pl-4 text-brand-navy/65" : "font-semibold text-brand-navy"
                } hover:text-brand-navy`}
              >
                {h.text}
              </button>
            ))}
          </nav>
        )}
      </div>
    );
  }

  return (
    <aside className="hidden lg:block lg:sticky lg:top-28 space-y-5">
      {/* 1. Table of Contents */}
      {headings.length > 0 && (
        <div className="rounded-2xl bg-brand-white border border-brand-navy/10 p-5 shadow-xs space-y-3.5">
          <div className="flex items-center gap-2 pb-2.5 border-b border-brand-navy/8">
            <List className="w-4 h-4 text-brand-navy stroke-[2.2]" />
            <h3 className="text-xs font-display uppercase tracking-wider font-bold text-brand-navy">
              In This Article
            </h3>
          </div>

          <nav aria-label="Table of contents" className="space-y-1">
            {headings.map((h) => {
              const isActive = activeId === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => scrollToHeading(h.id)}
                  className={`w-full text-left text-xs font-sans py-1.5 px-2.5 rounded-lg transition-all cursor-pointer border-l-2 ${
                    h.level === 3 ? "pl-5" : ""
                  } ${
                    isActive
                      ? "border-brand-yellow bg-brand-island-spice font-bold text-brand-navy"
                      : "border-transparent text-brand-navy/65 hover:text-brand-navy hover:bg-gray-50"
                  }`}
                >
                  {h.text}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* 2. Share Article Card */}
      <div className="rounded-2xl bg-brand-white border border-brand-navy/10 p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-brand-navy stroke-[2.2]" />
          <h3 className="text-xs font-display uppercase tracking-wider font-bold text-brand-navy">
            Share This Guide
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/80 text-xs font-display uppercase tracking-wider font-bold transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-gray-50 hover:bg-brand-navy hover:text-brand-yellow text-brand-navy border border-gray-200 text-xs font-display uppercase tracking-wider font-bold transition-colors cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>Copy Link</span>
          </button>
        </div>
      </div>

      {/* 3. Sticky Inspection Conversion Card */}
      <div className="rounded-2xl bg-brand-navy text-brand-white p-6 shadow-lg border border-white/10 relative overflow-hidden space-y-4">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-yellow via-amber-400 to-brand-yellow" />

        <div className="inline-flex items-center gap-1.5 text-[10px] font-display uppercase tracking-widest text-brand-yellow bg-brand-yellow/10 px-2.5 py-1 rounded-full border border-brand-yellow/25 font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Free Kerala Site Visit</span>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-lg font-display uppercase tracking-wide leading-snug text-white">
            Planning a Roof Project?
          </h3>
          <p className="text-xs text-white/75 font-sans leading-relaxed">
            Get a free on-site structural inspection and itemized cost estimate from our engineers.
          </p>
        </div>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() => openModal(articleCategory)}
            className="w-full py-2.5 px-4 rounded-xl bg-brand-yellow hover:bg-[#F3B81F] text-brand-navy font-display uppercase tracking-wider text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <span>Book Site Inspection</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>

          <a
            href={whatsappConsultUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 font-display uppercase tracking-wider text-xs font-bold transition-colors flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-3.5 h-3.5 text-brand-yellow" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    </aside>
  );
}

interface BlogBottomCtaProps {
  articleTitle: string;
  articleCategory: string;
  articleUrl: string;
}

export function BlogBottomCta({
  articleTitle,
  articleCategory,
  articleUrl,
}: BlogBottomCtaProps) {
  const { openModal } = useInspectionModal();
  const toast = useToast();

  const whatsappConsultUrl = `https://wa.me/${contactInfo.whatsappNumber || "918136983928"}?text=${encodeURIComponent(
    `Hello WELTRIQ Team, I just read "${articleTitle}" and would like to enquire about roofing.`
  )}`;

  const handleCopyLink = async () => {
    const shareTarget = typeof window !== "undefined" ? window.location.href : articleUrl;
    try {
      await navigator.clipboard.writeText(shareTarget);
      toast.success("Link Copied", "Article link copied to your clipboard.");
    } catch {
      toast.error("Copy Failed", "Please copy the link from your browser address bar.");
    }
  };

  return (
    <div className="mt-8 space-y-5">
      {/* Quick Mobile Share Bar */}
      <div className="lg:hidden rounded-2xl bg-brand-white border border-brand-navy/10 p-4 flex items-center justify-between gap-3 shadow-xs">
        <span className="text-xs font-display uppercase tracking-wider font-bold text-brand-navy flex items-center gap-2">
          <Share2 className="w-4 h-4 text-brand-yellow" />
          <span>Share Guide</span>
        </span>
        <div className="flex items-center gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${articleTitle}\n${articleUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-display uppercase font-bold"
          >
            WhatsApp
          </a>
          <button
            type="button"
            onClick={handleCopyLink}
            className="px-3 py-1.5 rounded-lg bg-gray-50 text-brand-navy border border-gray-200 text-xs font-display uppercase font-bold cursor-pointer"
          >
            Copy Link
          </button>
        </div>
      </div>

      {/* Desktop 3-Column Trust Strip (reinforces the sticky right inspection card without repeating it) */}
      <div className="hidden lg:block rounded-2xl bg-brand-white border border-brand-navy/10 p-6 sm:p-7 shadow-xs space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 text-xs font-display uppercase tracking-widest font-bold text-brand-navy">
            <ShieldCheck className="w-4 h-4 text-brand-yellow shrink-0" />
            <span>Why Homeowners Trust WELTRIQ</span>
          </div>
          <Link
            href="/services"
            className="text-xs font-display uppercase tracking-wider font-bold text-brand-navy hover:text-brand-yellow transition-colors inline-flex items-center gap-1"
          >
            <span>Explore Services</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-brand-navy/10">
          {[
            {
              step: "01",
              icon: MapPin,
              title: "Free Site Inspection",
              desc: "On-site slope, truss & rainwater runoff check at your plot.",
            },
            {
              step: "02",
              icon: FileText,
              title: "Itemized Clear Quote",
              desc: "Zero hidden charges across steel, tiles & labour.",
            },
            {
              step: "03",
              icon: ShieldCheck,
              title: "End-to-End Service",
              desc: "One dedicated team handles design, materials & work.",
            },
          ].map(({ step, icon: Icon, title, desc }) => (
            <div
              key={step}
              className="rounded-xl bg-brand-island-spice/70 border border-brand-navy/8 p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-lg bg-brand-yellow/25 text-brand-navy border border-brand-yellow/40 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-display font-bold text-brand-navy/35">
                  {step}
                </span>
              </div>
              <h4 className="font-display uppercase text-sm font-bold text-brand-navy tracking-wide leading-snug">
                {title}
              </h4>
              <p className="text-xs font-sans text-brand-navy/70 leading-relaxed">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Conversion Banner (sticky sidebar is hidden on small screens) */}
      <div className="lg:hidden rounded-2xl bg-brand-navy text-brand-white p-6 sm:p-8 border border-white/10 shadow-md relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-yellow via-amber-400 to-brand-navy" />
        <div className="space-y-1">
          <h3 className="font-display font-bold uppercase text-lg sm:text-xl text-brand-white tracking-wide">
            Planning a Roofing Project in Kerala?
          </h3>
          <p className="text-xs sm:text-sm text-brand-white/75 font-sans">
            Book a free on-site structural inspection or chat directly with our engineering team.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openModal(articleCategory)}
            className="px-5 py-2.5 rounded-xl bg-brand-yellow hover:bg-[#F3B81F] text-brand-navy font-display uppercase tracking-wider text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 active:scale-[0.98]"
          >
            <span>Book Free Inspection</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
          <a
            href={whatsappConsultUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 font-display uppercase tracking-wider text-xs font-bold transition-colors inline-flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5 text-brand-yellow" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
