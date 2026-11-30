"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

interface BlogSearchBarProps {
  initialSearch?: string;
  category?: string;
}

export function BlogSearchBar({
  initialSearch = "",
  category,
}: BlogSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialSearch);
  const lastCommittedRef = useRef(initialSearch.trim());

  const navigateWithQuery = useCallback(
    (rawValue: string) => {
      const trimmed = rawValue.trim();
      const qs = new URLSearchParams();
      if (category) qs.set("category", category);
      if (trimmed) qs.set("search", trimmed);
      const target = qs.toString() ? `/blog?${qs.toString()}` : "/blog";
      lastCommittedRef.current = trimmed;
      router.replace(target, { scroll: false });
    },
    [category, router]
  );

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === lastCommittedRef.current) return;

    const timer = window.setTimeout(() => {
      navigateWithQuery(trimmed);
    }, 280);

    return () => window.clearTimeout(timer);
  }, [query, navigateWithQuery]);

  const handleClear = () => {
    setQuery("");
    navigateWithQuery("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWithQuery(query);
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="w-full max-w-lg mx-auto"
    >
      <div className="relative flex items-center bg-brand-white rounded-full border border-brand-navy/15 shadow-xs focus-within:border-brand-navy focus-within:ring-2 focus-within:ring-brand-yellow/35 transition-all">
        <Search className="w-4 h-4 text-brand-navy/45 absolute left-4 pointer-events-none shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search roofing topics..."
          aria-label="Search blog articles"
          className="w-full bg-transparent pl-11 pr-10 py-3 rounded-full text-sm font-sans text-brand-navy placeholder:text-brand-navy/45 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-3 p-1.5 rounded-full text-brand-navy/45 hover:text-brand-navy hover:bg-brand-island-spice transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </form>
  );
}
