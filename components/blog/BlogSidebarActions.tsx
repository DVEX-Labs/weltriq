"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  List,
  Share2,
  Link2,
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  MapPin,
  FileText,
  Phone,
  CheckCircle2,
  Mail,
} from "lucide-react";
import { BlogHeading } from "@/lib/blog/config";
import { useInspectionModal } from "@/components/providers/InspectionModalProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import { useContactInfo } from "@/data/contact";

interface ShareControlsProps {
  articleTitle: string;
  articleUrl: string;
  variant: "sidebar" | "mobile";
}

function ShareControls({ articleTitle, articleUrl, variant }: ShareControlsProps) {
  const toast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);

  const getShareUrl = () =>
    typeof window !== "undefined" ? window.location.href : articleUrl;

  const handleCopyLink = async () => {
    const shareTarget = getShareUrl();
    try {
      await navigator.clipboard.writeText(shareTarget);
      toast.success("Link Copied", "Article link copied to your clipboard.");
    } catch {
      toast.error("Copy Failed", "Please copy the link from your browser address bar.");
    }
  };

  const handleShareAll = async () => {
    const shareTarget = getShareUrl();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: articleTitle,
          text: `${articleTitle} — WELTRIQ Roofing Guide`,
          url: shareTarget,
        });
        return;
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }
    setMenuOpen((prev) => !prev);
  };

  const shareUrl = getShareUrl();
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(`${articleTitle} — WELTRIQ Roofing Guide`);

  const shareChannels = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${articleTitle} — WELTRIQ Roofing Guide\n${shareUrl}`)}`,
      accent: "text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100",
      isWhatsApp: true,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      accent: "text-sky-800 bg-sky-50 border-sky-200 hover:bg-sky-100",
    },
    {
      label: "X / Twitter",
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      accent: "text-brand-navy bg-slate-100 border-slate-200 hover:bg-slate-200",
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      accent: "text-blue-800 bg-blue-50 border-blue-200 hover:bg-blue-100",
    },
    {
      label: "Email",
      href: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`Check out this roofing guide from WELTRIQ:\n\n${articleTitle}\n${shareUrl}`)}`,
      accent: "text-brand-navy bg-amber-50 border-amber-200 hover:bg-amber-100",
      isEmail: true,
    },
  ];

  const isMobile = variant === "mobile";

  return (
    <div className="space-y-3">
      <div
        className={
          isMobile
            ? "grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto"
            : "grid grid-cols-2 gap-2.5"
        }
      >
        <button
          type="button"
          onClick={handleShareAll}
          className={`flex items-center justify-center gap-1.5 px-3.5 ${
            isMobile ? "py-2" : "py-2.5"
          } rounded-xl bg-brand-navy hover:bg-brand-navy/90 text-brand-white text-xs font-display font-normal uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer`}
        >
          <Share2 className="w-3.5 h-3.5 shrink-0" />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className={`flex items-center justify-center gap-1.5 px-3.5 ${
            isMobile ? "py-2" : "py-2.5"
          } rounded-xl bg-brand-white hover:bg-brand-navy hover:text-brand-white hover:border-brand-navy text-brand-navy border border-slate-200 text-xs font-display font-normal uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer`}
        >
          <Link2 className="w-3.5 h-3.5 shrink-0" />
          <span>Copy Link</span>
        </button>
      </div>

      {menuOpen && (
        <div className="pt-2 border-t border-slate-200/80 grid grid-cols-2 gap-2">
          {shareChannels.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.isEmail ? undefined : "_blank"}
              rel={item.isEmail ? undefined : "noopener noreferrer"}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border text-[11px] font-display font-normal uppercase tracking-wider transition-colors ${item.accent}`}
            >
              {item.isWhatsApp && <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />}
              {item.isEmail && <Mail className="w-3.5 h-3.5 shrink-0" />}
              <span>{item.label}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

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
  const contactInfo = useContactInfo();
  const { openModal } = useInspectionModal();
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

  const telHref = `tel:${contactInfo.phone.replace(/\s+/g, "")}`;

  // Mobile collapsible TOC pill above article body
  if (mode === "mobile-toc") {
    if (headings.length === 0) return null;

    return (
      <div className="lg:hidden mb-6 rounded-2xl bg-slate-50/90 border border-slate-200/90 overflow-hidden">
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
    <div className="space-y-5">
      {/* 1. Table of Contents */}
      {headings.length > 0 && (
        <div className="rounded-2xl bg-slate-50/85 border border-slate-200/90 p-5 space-y-3.5">
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-200">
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
                      ? "border-brand-yellow bg-brand-white font-bold text-brand-navy shadow-2xs"
                      : "border-transparent text-brand-navy/65 hover:text-brand-navy hover:bg-brand-white/60"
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
      <div className="rounded-2xl bg-slate-50/85 border border-slate-200/90 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-brand-navy stroke-[2.2]" />
          <h3 className="text-xs font-display uppercase tracking-wider font-bold text-brand-navy">
            Share This Guide
          </h3>
        </div>

        <ShareControls
          articleTitle={articleTitle}
          articleUrl={articleUrl}
          variant="sidebar"
        />
      </div>

      {/* 3. Sticky Inspection Conversion Card */}
      <div className="rounded-2xl bg-brand-navy text-brand-white p-6 shadow-md border border-brand-navy relative overflow-hidden space-y-4">
        <div
          aria-hidden="true"
          className="absolute -top-14 -right-14 w-36 h-36 rounded-full bg-brand-yellow/15 blur-2xl pointer-events-none"
        />

        <div className="relative inline-flex items-center gap-1.5 text-[10px] font-display font-normal uppercase tracking-widest text-brand-yellow bg-white/8 px-3 py-1 rounded-full border border-white/10">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Free Kerala Site Visit</span>
        </div>

        <div className="relative space-y-1.5">
          <h3 className="text-xl font-display font-normal uppercase tracking-wide leading-snug text-white">
            Planning a Roof Project?
          </h3>
          <p className="text-xs text-white/75 font-sans leading-relaxed">
            Book an on-site visit from our engineering team across Kerala.
          </p>
        </div>

        <ul className="relative space-y-2 text-xs text-white/85 font-sans pt-1">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-yellow shrink-0" />
            <span>Free slope &amp; truss assessment</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-yellow shrink-0" />
            <span>Itemized written cost estimate</span>
          </li>
        </ul>

        <div className="relative space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => openModal(articleCategory)}
            className="w-full py-3 px-4 rounded-xl bg-brand-yellow hover:bg-[#F3B81F] text-brand-navy font-display font-normal uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <span>Book Free Inspection</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>

          <a
            href={telHref}
            className="w-full py-2.5 px-4 rounded-xl bg-white/8 hover:bg-white/14 text-white border border-white/12 font-sans text-xs transition-colors flex items-center justify-center gap-2"
          >
            <Phone className="w-3.5 h-3.5 text-brand-yellow" />
            <span>Call {contactInfo.phone}</span>
          </a>
        </div>
      </div>
    </div>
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
  const contactInfo = useContactInfo();
  const { openModal } = useInspectionModal();

  const whatsappConsultUrl = `https://wa.me/${contactInfo.whatsappNumber || "918136983928"}?text=${encodeURIComponent(
    `Hello WELTRIQ Team, I just read "${articleTitle}" and would like to enquire about roofing.`
  )}`;

  return (
    <div className="mt-8 space-y-5">
      {/* Quick Mobile Share Bar */}
      <div className="lg:hidden rounded-2xl bg-slate-50/90 border border-slate-200/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs font-display font-normal uppercase tracking-wider text-brand-navy flex items-center gap-2 whitespace-nowrap">
          <Share2 className="w-4 h-4 text-brand-yellow shrink-0" />
          <span>Share This Guide</span>
        </span>
        <ShareControls
          articleTitle={articleTitle}
          articleUrl={articleUrl}
          variant="mobile"
        />
      </div>

      {/* Desktop 3-Column Trust Strip (reinforces the sticky right inspection card without repeating it) */}
      <div className="hidden lg:block rounded-2xl bg-slate-50/85 border border-slate-200/90 p-6 sm:p-7 space-y-5">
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

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200">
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
              className="rounded-xl bg-brand-white border border-slate-200/80 p-4 space-y-2 shadow-2xs"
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
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 font-display font-normal uppercase tracking-wider text-xs transition-colors inline-flex items-center gap-1.5"
          >
            <WhatsAppIcon className="w-3.5 h-3.5 text-brand-yellow shrink-0" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
