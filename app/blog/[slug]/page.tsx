import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, Calendar, User, Tag, Lightbulb } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { getPublishedArticleBySlug, getRelatedArticles } from "@/lib/blog/db";
import { extractBlogHeadings } from "@/lib/blog/config";
import { BlogArticleBody } from "@/components/blog/BlogArticleBody";
import { BlogReadingProgress } from "@/components/blog/BlogReadingProgress";
import { BlogSidebarActions, BlogBottomCta } from "@/components/blog/BlogSidebarActions";
import { BlogCard } from "@/components/blog/BlogCard";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

const SITE_URL = "https://weltriq.in";

/**
 * Legacy posts auto-sliced the start of `content` as `excerpt`.
 * Hide the separate Key Summary card when `excerpt` simply repeats the opening lines.
 */
function isDuplicateExcerpt(excerpt: string | undefined, content: string): boolean {
  if (!excerpt) return true;
  const normalize = (str: string) =>
    str.replace(/[#*`>_\-\[\]\s.…]/g, "").toLowerCase();
  const normExcerpt = normalize(excerpt);
  const normContent = normalize(content);
  if (!normExcerpt) return true;
  const probeLength = Math.min(normExcerpt.length, 60);
  return normContent.startsWith(normExcerpt.slice(0, probeLength));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);

  if (!article) {
    return {
      title: "Article Not Found | WELTRIQ Roofing Solutions",
      robots: { index: false, follow: false },
    };
  }

  const title = article.seoTitle || `${article.title} | WELTRIQ`;
  const description = article.seoDescription || article.excerpt;
  const canonicalUrl = `${SITE_URL}/blog/${article.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "article",
      publishedTime: article.publishedAt || article.createdAt,
      modifiedTime: article.updatedAt,
      section: article.category,
      images: article.coverImage
        ? [
            {
              url: article.coverImage,
              width: 1200,
              height: 675,
              alt: article.coverImageAlt || article.title,
            },
          ]
        : [],
    },
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);

  // Return 404 if article doesn't exist or is unpublished/draft
  if (!article) {
    notFound();
  }

  const related = await getRelatedArticles(article.slug, article.category, 3);
  const headings = extractBlogHeadings(article.content);
  const showCustomSummary = !isDuplicateExcerpt(article.excerpt, article.content);
  const canonicalUrl = `${SITE_URL}/blog/${article.slug}`;

  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : new Date(article.updatedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });

  // JSON-LD Article Schema
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seoDescription || article.excerpt,
    image: article.coverImage ? [article.coverImage] : [],
    datePublished: article.publishedAt || article.createdAt,
    dateModified: article.updatedAt,
    author: {
      "@type": "Person",
      name: article.author?.name || "WELTRIQ Technical Team",
      jobTitle: article.author?.role || "Roofing Specialist",
    },
    publisher: {
      "@type": "Organization",
      name: "WELTRIQ Roofing Solutions",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/favicon.ico`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
  };

  const relatedGridCols =
    related.length === 1
      ? "grid-cols-1 max-w-md"
      : related.length === 2
        ? "grid-cols-1 sm:grid-cols-2 max-w-4xl"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <main className="w-full bg-brand-island-spice/40">
      <BlogReadingProgress />

      {/* Structured Data Script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Article Hero Header */}
      <section
        className={`bg-brand-navy text-brand-white pt-10 sm:pt-12 md:pt-14 relative overflow-hidden ${
          article.coverImage ? "pb-20 sm:pb-24 md:pb-28" : "pb-14 md:pb-16"
        }`}
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] pointer-events-none" />

        <Container className="relative z-10 max-w-6xl mx-auto">
          {/* Back link & breadcrumbs */}
          <div className="flex items-center justify-between gap-4 text-xs font-display uppercase tracking-wider text-brand-white/75 mb-7 pb-4 border-b border-brand-white/10">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 hover:text-brand-yellow transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to all articles</span>
            </Link>
            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex items-center gap-2 text-brand-white/55 text-[11px]"
            >
              <Link href="/" className="hover:text-brand-white transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href="/blog" className="hover:text-brand-white transition-colors">
                Blog
              </Link>
              <span>/</span>
              <Link
                href={`/blog?category=${encodeURIComponent(article.category)}`}
                className="text-brand-yellow hover:underline truncate max-w-[180px]"
              >
                {article.category}
              </Link>
            </nav>
          </div>

          <div className="max-w-4xl">
            {/* Clickable Category Badge */}
            <div className="mb-4">
              <Link
                href={`/blog?category=${encodeURIComponent(article.category)}`}
                className="text-xs font-display uppercase tracking-widest font-bold text-brand-navy bg-brand-yellow hover:bg-[#F3B81F] px-3.5 py-1 rounded-full inline-block transition-colors"
              >
                {article.category}
              </Link>
            </div>

            {/* H1 Article Title */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.35rem] font-display uppercase leading-[1.05] tracking-tight text-brand-white text-balance mb-6">
              {article.title}
            </h1>

            {/* Metadata Row */}
            <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-xs sm:text-sm text-brand-white/80 font-sans pt-4 border-t border-brand-white/10">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-yellow shrink-0" />
                <span>{formattedDate}</span>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand-yellow shrink-0" />
                <span>{article.readingTimeMinutes} min read</span>
              </div>

              {article.author?.name && (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-brand-yellow shrink-0" />
                  <span>
                    <strong className="font-semibold text-brand-white">
                      {article.author.name}
                    </strong>
                    {article.author.role && (
                      <span className="text-brand-white/55">
                        {" "}
                        • {article.author.role}
                      </span>
                    )}
                  </span>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* Main Article Workspace */}
      <section className="pb-16 md:pb-24">
        <Container className="max-w-6xl mx-auto">
          {/* Overlapping 16:9 Featured Cover Image */}
          {article.coverImage ? (
            <div className="-mt-12 sm:-mt-14 md:-mt-16 mb-8 md:mb-12 relative z-20">
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden shadow-xl border-4 border-brand-white bg-brand-white">
                <Image
                  src={article.coverImage}
                  alt={article.coverImageAlt || article.title}
                  fill
                  priority
                  sizes="(max-width: 1200px) 100vw, 1152px"
                  className="object-cover"
                />
              </div>
            </div>
          ) : (
            <div className="pt-10 md:pt-12" />
          )}

          {/* Mobile Collapsible Table of Contents */}
          <BlogSidebarActions
            headings={headings}
            articleTitle={article.title}
            articleCategory={article.category}
            articleUrl={canonicalUrl}
            mode="mobile-toc"
          />

          {/* 8 + 4 Editorial Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Reading Column */}
            <div className="lg:col-span-8 min-w-0">
              {/* Custom Key Summary Callout (only shown when distinct from opening prose) */}
              {showCustomSummary && (
                <div className="p-6 md:p-7 rounded-2xl bg-brand-white border border-brand-navy/10 border-l-4 border-l-brand-yellow shadow-xs mb-7">
                  <div className="flex items-center gap-2 text-[11px] font-display uppercase tracking-widest font-bold text-brand-navy mb-2">
                    <Lightbulb className="w-3.5 h-3.5 text-brand-yellow" />
                    <span>Key Summary</span>
                  </div>
                  <p className="text-base sm:text-lg font-sans text-brand-navy/85 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>
              )}

              {/* Article Prose Sheet */}
              <article className="bg-brand-white p-6 sm:p-10 md:p-12 rounded-2xl border border-brand-navy/10 shadow-xs">
                <BlogArticleBody content={article.content} />

                {/* Topic Tags */}
                {article.tags && article.tags.length > 0 && (
                  <div className="mt-10 pt-6 border-t border-brand-navy/10 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-display uppercase tracking-wider font-bold text-brand-navy/55 mr-1">
                      <Tag className="w-3.5 h-3.5 text-brand-yellow" />
                      <span>Topics:</span>
                    </span>
                    {article.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/blog?search=${encodeURIComponent(tag)}`}
                        className="px-3 py-1 rounded-full bg-brand-island-spice hover:bg-brand-yellow/25 text-brand-navy border border-brand-navy/10 text-xs font-sans font-medium transition-colors"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                )}
              </article>

              {/* Mobile Share Strip + Full-Width Inspection CTA */}
              <BlogBottomCta
                articleTitle={article.title}
                articleCategory={article.category}
                articleUrl={canonicalUrl}
              />
            </div>

            {/* Right Sticky Sidebar (Desktop) */}
            <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-8">
              <BlogSidebarActions
                headings={headings}
                articleTitle={article.title}
                articleCategory={article.category}
                articleUrl={canonicalUrl}
                mode="sidebar"
              />
            </aside>
          </div>
        </Container>
      </section>

      {/* Related Articles Section */}
      {related.length > 0 && (
        <Section className="bg-brand-white border-t border-brand-navy/10 py-16 md:py-20 lg:py-24">
          <Container className="max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <span className="text-xs font-display uppercase tracking-widest font-bold text-brand-navy/70 bg-brand-navy/5 px-4 py-1.5 rounded-full border border-brand-navy/10 inline-block mb-3">
                  MORE ARTICLES
                </span>
                <h2 className="text-2xl sm:text-3xl font-display uppercase text-brand-navy">
                  Related Insights
                </h2>
              </div>
              <Link
                href="/blog"
                className="px-4 py-2 rounded-xl border border-brand-navy/15 bg-brand-island-spice/60 hover:bg-brand-navy hover:text-brand-white text-xs font-display uppercase tracking-wider font-bold text-brand-navy transition-colors inline-flex items-center gap-2 self-start sm:self-auto"
              >
                <span>View All Articles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className={`grid ${relatedGridCols} gap-6 md:gap-8`}>
              {related.map((rel) => (
                <BlogCard key={rel.id} article={rel} />
              ))}
            </div>
          </Container>
        </Section>
      )}
    </main>
  );
}
