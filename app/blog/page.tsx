import React from "react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { getPublishedArticles } from "@/lib/blog/db";
import { BlogGrid } from "@/components/blog/BlogGrid";
import { BlogEmptyState } from "@/components/blog/BlogEmptyState";
import { BlogSearchBar } from "@/components/blog/BlogSearchBar";

export const metadata: Metadata = {
  title: "Roofing Insights & Expert Guides | WELTRIQ",
  description:
    "Explore roofing guides, material insights, and practical advice to help you make informed decisions for your project.",
  alternates: { canonical: "/blog" },
};

export const dynamic = "force-dynamic";

interface BlogPageProps {
  searchParams: Promise<{
    page?: string;
    category?: string;
    search?: string;
  }>;
}

function buildBlogHref(params: {
  page?: number;
  category?: string;
  search?: string;
}): string {
  const qs = new URLSearchParams();
  if (params.category) qs.set("category", params.category);
  if (params.search) qs.set("search", params.search);
  if (params.page && params.page > 1) qs.set("page", String(params.page));
  const queryString = qs.toString();
  return queryString ? `/blog?${queryString}` : "/blog";
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const resolvedParams = await searchParams;
  const currentPage = parseInt(resolvedParams.page || "1", 10) || 1;
  const category = resolvedParams.category?.trim() || undefined;
  const search = resolvedParams.search?.trim() || undefined;

  const { items, total, totalPages, page } = await getPublishedArticles({
    page: currentPage,
    category,
    search,
  });

  return (
    <main className="w-full">
      {/* 1. Editorial Full-Width Hero (pt-28..32 ensures clear navbar clearance) */}
      <section className="relative min-h-[clamp(380px,46vh,480px)] flex items-center bg-brand-navy text-brand-white overflow-hidden pt-28 sm:pt-32">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/refined/blog_hero.webp"
            alt="Professional roofing installation and structural detailing"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center md:object-[center_48%]"
          />
          <div className="absolute inset-0 bg-brand-navy/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/95 via-brand-navy/45 to-brand-navy/40" />
        </div>

        <Container className="relative z-10 w-full py-12 md:py-16">
          <div className="max-w-4xl space-y-5 md:space-y-6">
            <div className="flex items-center gap-3">
              <span className="text-brand-white/80 font-display uppercase tracking-[0.18em] text-xs sm:text-sm">
                ARTICLES &amp; INSIGHTS
              </span>
              <span className="h-px w-10 bg-brand-white/30" aria-hidden="true" />
            </div>
            <h1 className="max-w-4xl text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display uppercase leading-[0.98] tracking-tight text-brand-white break-normal hyphens-none">
              ROOFING INSIGHTS &amp; EXPERT GUIDES
            </h1>
            <p className="max-w-2xl text-base sm:text-lg md:text-xl text-brand-white/85 leading-relaxed text-balance font-sans">
              Explore roofing guides, material insights, and practical advice to help you make informed decisions for your project.
            </p>
          </div>
        </Container>
      </section>

      {/* 2. Search & Published Editorial Grid */}
      <Section className="bg-brand-island-spice py-10 md:py-14 lg:py-16 border-b border-brand-navy/5">
        <Container className="space-y-8 md:space-y-10">
          {/* Centered Live Search Input (no Search button needed) */}
          {(total > 0 || category || search) && (
            <div className="space-y-4">
              <BlogSearchBar initialSearch={search || ""} category={category} />

              {(category || search) && (
                <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm text-brand-navy/75 font-sans">
                  <span>
                    Showing <strong>{total}</strong>{" "}
                    {total === 1 ? "article" : "articles"}
                    {category && (
                      <>
                        {" "}
                        in <strong className="text-brand-navy">{category}</strong>
                      </>
                    )}
                    {search && (
                      <>
                        {" "}
                        matching &ldquo;<strong>{search}</strong>&rdquo;
                      </>
                    )}
                  </span>
                  <Link
                    href="/blog"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-white text-brand-navy border border-brand-navy/15 text-xs font-display font-normal uppercase hover:border-brand-navy transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Results */}
          {total === 0 ? (
            category || search ? (
              <div className="bg-brand-white rounded-2xl border border-brand-navy/10 p-10 sm:p-14 text-center max-w-2xl mx-auto shadow-xs space-y-4">
                <h2 className="font-display uppercase text-2xl text-brand-navy">
                  No Matching Articles Found
                </h2>
                <p className="text-sm sm:text-base text-brand-navy/65 font-sans">
                  We couldn&apos;t find any published guides matching your current filter. Try clearing the search or browsing all roofing guides.
                </p>
                <div className="pt-2">
                  <Link
                    href="/blog"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-yellow hover:bg-[#F3B81F] text-brand-navy font-display uppercase tracking-wider text-xs font-bold transition-colors"
                  >
                    <span>Browse All Articles</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <BlogEmptyState />
            )
          ) : (
            <div className="space-y-10">
              {/* Uniform 3-Card Editorial Grid */}
              <BlogGrid articles={items} columns={3} />

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-8 border-t border-brand-navy/10">
                  {page > 1 && (
                    <Link
                      href={buildBlogHref({ page: page - 1, category, search })}
                      className="px-4 py-2 rounded-lg bg-brand-white border border-brand-navy/15 text-brand-navy text-xs font-display uppercase tracking-wider font-bold hover:border-brand-navy transition-colors"
                    >
                      &larr; Previous Page
                    </Link>
                  )}
                  <span className="text-xs text-brand-navy/60 font-sans px-2">
                    Page {page} of {totalPages}
                  </span>
                  {page < totalPages && (
                    <Link
                      href={buildBlogHref({ page: page + 1, category, search })}
                      className="px-4 py-2 rounded-lg bg-brand-white border border-brand-navy/15 text-brand-navy text-xs font-display uppercase tracking-wider font-bold hover:border-brand-navy transition-colors"
                    >
                      Next Page &rarr;
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}
        </Container>
      </Section>
    </main>
  );
}
