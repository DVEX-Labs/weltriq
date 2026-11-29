import React from "react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Search, X, Clock, Calendar, ArrowRight, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { getPublishedArticles } from "@/lib/blog/db";
import { BLOG_CATEGORIES } from "@/lib/blog/config";
import { BlogGrid } from "@/components/blog/BlogGrid";
import { BlogEmptyState } from "@/components/blog/BlogEmptyState";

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

  const showFeaturedHero = !category && !search && page === 1 && items.length > 1;
  const featuredArticle = showFeaturedHero ? items[0] : null;
  const gridArticles = showFeaturedHero ? items.slice(1) : items;

  const featuredDate = featuredArticle
    ? new Date(featuredArticle.publishedAt || featuredArticle.updatedAt).toLocaleDateString(
        "en-US",
        { month: "short", day: "numeric", year: "numeric" }
      )
    : "";

  return (
    <main className="w-full">
      {/* 1. Editorial Full-Width Hero (pt-28..32 ensures clear navbar clearance) */}
      <section className="relative min-h-[clamp(480px,56vh,580px)] flex items-center bg-brand-navy text-brand-white overflow-hidden pt-28 sm:pt-32">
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

      {/* 2. Category Filters, Search & Published Editorial Content */}
      <Section className="bg-brand-island-spice py-12 md:py-16 lg:py-20 border-b border-brand-navy/5 min-h-[420px]">
        <Container className="space-y-10">
          {/* Category Filter Pills & Search Bar */}
          <div className="bg-brand-white p-4 sm:p-5 rounded-2xl border border-brand-navy/10 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                <Link
                  href={buildBlogHref({ search })}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-display uppercase tracking-wider font-bold whitespace-nowrap transition-colors border ${
                    !category
                      ? "bg-brand-navy text-brand-white border-brand-navy"
                      : "bg-brand-island-spice/60 text-brand-navy/75 border-brand-navy/10 hover:border-brand-navy/30 hover:text-brand-navy"
                  }`}
                >
                  All Guides
                </Link>
                {BLOG_CATEGORIES.map((cat) => {
                  const isActive = category === cat;
                  return (
                    <Link
                      key={cat}
                      href={buildBlogHref({ category: cat, search })}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-display uppercase tracking-wider font-bold whitespace-nowrap transition-colors border ${
                        isActive
                          ? "bg-brand-yellow text-brand-navy border-brand-yellow"
                          : "bg-brand-island-spice/60 text-brand-navy/75 border-brand-navy/10 hover:border-brand-navy/30 hover:text-brand-navy"
                      }`}
                    >
                      {cat}
                    </Link>
                  );
                })}
              </div>

              {/* Search Input Form */}
              <form
                action="/blog"
                method="GET"
                className="flex items-center gap-2 w-full lg:w-80 shrink-0"
              >
                {category && (
                  <input type="hidden" name="category" value={category} />
                )}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-brand-navy/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    name="search"
                    defaultValue={search || ""}
                    placeholder="Search roofing topics..."
                    aria-label="Search blog articles"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-brand-navy/15 bg-brand-island-spice/30 text-sm font-sans text-brand-navy placeholder:text-brand-navy/40 focus:outline-none focus:border-brand-navy"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-navy hover:bg-brand-navy/90 text-brand-white text-xs font-display uppercase tracking-wider font-bold transition-colors cursor-pointer shrink-0"
                >
                  Search
                </button>
              </form>
            </div>

            {/* Active Filter Summary */}
            {(category || search) && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-brand-navy/10 text-xs sm:text-sm">
                <div className="text-brand-navy/80 font-sans">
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
                </div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-brand-island-spice text-brand-navy border border-brand-navy/15 text-xs font-display uppercase font-bold hover:border-brand-navy transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear Filter</span>
                </Link>
              </div>
            )}
          </div>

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
            <div className="space-y-12">
              {/* Featured Lead Article Card (Unfiltered Page 1 with 2+ posts) */}
              {featuredArticle && (
                <Link
                  href={`/blog/${featuredArticle.slug}`}
                  className="group block bg-brand-white rounded-2xl border border-brand-navy/10 overflow-hidden shadow-xs hover:shadow-md hover:border-brand-navy/25 transition-all duration-300"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    <div className="lg:col-span-7 relative aspect-video lg:aspect-auto lg:min-h-[340px] bg-gray-100 overflow-hidden">
                      {featuredArticle.coverImage ? (
                        <Image
                          src={featuredArticle.coverImage}
                          alt={
                            featuredArticle.coverImageAlt ||
                            featuredArticle.title
                          }
                          fill
                          priority
                          sizes="(max-width: 1024px) 100vw, 60vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-brand-navy/5 font-display text-brand-navy/20 uppercase text-xl">
                          WELTRIQ Insights
                        </div>
                      )}
                      <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-navy text-brand-yellow text-[10px] font-display uppercase tracking-widest font-bold shadow-sm">
                        <Sparkles className="w-3 h-3" />
                        <span>Latest Guide</span>
                      </span>
                    </div>

                    <div className="lg:col-span-5 p-6 sm:p-8 md:p-10 flex flex-col justify-between gap-6">
                      <div className="space-y-4">
                        <span className="inline-block px-3 py-1 rounded-full bg-brand-island-spice border border-brand-navy/10 text-[11px] font-display uppercase tracking-wider font-bold text-brand-navy">
                          {featuredArticle.category}
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-display uppercase leading-tight text-brand-navy group-hover:text-brand-navy/80 transition-colors">
                          {featuredArticle.title}
                        </h2>
                        <p className="text-sm sm:text-base font-sans text-brand-navy/70 leading-relaxed line-clamp-3">
                          {featuredArticle.excerpt}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-brand-navy/10 text-xs text-brand-navy/60 font-sans">
                        <div className="flex items-center gap-4">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-brand-yellow" />
                            <span>{featuredDate}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-brand-yellow" />
                            <span>{featuredArticle.readingTimeMinutes} min read</span>
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 font-display uppercase tracking-wider font-bold text-brand-navy group-hover:translate-x-1 transition-transform">
                          <span>Read</span>
                          <ArrowRight className="w-3.5 h-3.5 text-brand-yellow" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              )}

              {/* Responsive Editorial Grid */}
              {gridArticles.length > 0 && <BlogGrid articles={gridArticles} />}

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
