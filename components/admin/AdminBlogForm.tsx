"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Send,
  UploadCloud,
  Sparkles,
  X,
  Plus,
  Check,
  Eye,
  PenLine,
  ExternalLink,
  Clock,
  Tag as TagIcon,
  Save,
  RotateCcw,
} from "lucide-react";
import { BlogArticle, BlogStatus } from "@/lib/blog/types";
import {
  BLOG_CATEGORIES,
  calculateReadingTime,
  generateSlug,
} from "@/lib/blog/config";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/providers/ToastProvider";
import { BlogArticleBody } from "@/components/blog/BlogArticleBody";

interface AdminBlogFormProps {
  initialData?: BlogArticle;
  isEditing?: boolean;
}

/** Determine whether the initial excerpt was a distinct custom summary or auto-sliced from content. */
function getInitialCustomExcerpt(article?: BlogArticle): string {
  if (!article?.excerpt) return "";
  const normalize = (str: string) =>
    str.replace(/[#*`>_\-\[\]\s.…]/g, "").toLowerCase();
  const normEx = normalize(article.excerpt);
  const normBody = normalize(article.content || "");
  if (!normEx) return "";
  if (normBody.startsWith(normEx.slice(0, Math.min(normEx.length, 60)))) {
    return "";
  }
  return article.excerpt;
}

export function AdminBlogForm({ initialData, isEditing = false }: AdminBlogFormProps) {
  const router = useRouter();
  const toast = useToast();

  // Categories list (defaults + any existing category from initialData)
  const initialCategories = Array.from(
    new Set([
      ...BLOG_CATEGORIES,
      ...(initialData?.category ? [initialData.category] : []),
    ])
  );

  // Core Content Fields
  const [title, setTitle] = useState(initialData?.title || "");
  const [excerpt, setExcerpt] = useState(() => getInitialCustomExcerpt(initialData));
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || "");
  const [content, setContent] = useState(initialData?.content || "");

  // Publishing & Metadata Fields
  const [status, setStatus] = useState<BlogStatus>(
    initialData?.status || "published"
  );
  const [category, setCategory] = useState(
    initialData?.category || BLOG_CATEGORIES[0]
  );
  const [categoriesList, setCategoriesList] =
    useState<string[]>(initialCategories);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryAddedNotice, setCategoryAddedNotice] = useState(false);

  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [tagInput, setTagInput] = useState("");

  // Interactive UI State
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Local browser auto-save (survives accidental page refreshes)
  const draftStorageKey =
    isEditing && initialData?.id
      ? `weltriq_blog_draft_${initialData.id}`
      : "weltriq_blog_draft_new";
  const [draftReady, setDraftReady] = useState(false);
  const [hasLocalDraft, setHasLocalDraft] = useState(false);

  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(draftStorageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            title?: string;
            excerpt?: string;
            coverImage?: string;
            content?: string;
            status?: BlogStatus;
            category?: string;
            tags?: string[];
            updatedAtLocal?: number;
          };

          const dbUpdatedMs = initialData?.updatedAt
            ? new Date(initialData.updatedAt).getTime()
            : 0;
          const isFreshDraft =
            !isEditing ||
            (typeof parsed.updatedAtLocal === "number" &&
              parsed.updatedAtLocal > dbUpdatedMs);

          if (parsed && typeof parsed === "object" && isFreshDraft) {
            if (typeof parsed.title === "string") setTitle(parsed.title);
            if (typeof parsed.excerpt === "string") setExcerpt(parsed.excerpt);
            if (typeof parsed.coverImage === "string") setCoverImage(parsed.coverImage);
            if (typeof parsed.content === "string") setContent(parsed.content);
            if (parsed.status === "draft" || parsed.status === "published") {
              setStatus(parsed.status);
            }
            if (typeof parsed.category === "string" && parsed.category.trim()) {
              const restoredCat = parsed.category;
              setCategory(restoredCat);
              setCategoriesList((prev) =>
                prev.includes(restoredCat) ? prev : [...prev, restoredCat]
              );
            }
            if (Array.isArray(parsed.tags)) {
              setTags(parsed.tags.filter((t): t is string => typeof t === "string"));
            }
            setHasLocalDraft(true);
          }
        }
      } catch {
        // Ignore malformed localStorage data
      } finally {
        setDraftReady(true);
      }
    }, 0);

    return () => window.clearTimeout(hydrateTimer);
  }, [draftStorageKey, isEditing, initialData?.updatedAt]);

  useEffect(() => {
    if (!draftReady) return;

    const initialExcerpt = getInitialCustomExcerpt(initialData);
    const hasUnsavedChanges = isEditing
      ? title !== (initialData?.title || "") ||
        excerpt !== initialExcerpt ||
        coverImage !== (initialData?.coverImage || "") ||
        content !== (initialData?.content || "") ||
        status !== (initialData?.status || "published") ||
        category !== (initialData?.category || BLOG_CATEGORIES[0]) ||
        JSON.stringify(tags) !== JSON.stringify(initialData?.tags || [])
      : Boolean(
          title.trim() ||
            excerpt.trim() ||
            coverImage.trim() ||
            content.trim() ||
            tags.length > 0
        );

    const timer = window.setTimeout(() => {
      try {
        if (!hasUnsavedChanges) {
          window.localStorage.removeItem(draftStorageKey);
          setHasLocalDraft(false);
          return;
        }
        window.localStorage.setItem(
          draftStorageKey,
          JSON.stringify({
            title,
            excerpt,
            coverImage,
            content,
            status,
            category,
            tags,
            updatedAtLocal: Date.now(),
          })
        );
        setHasLocalDraft(true);
      } catch {
        // Ignore storage quota errors
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [
    draftReady,
    draftStorageKey,
    isEditing,
    initialData,
    title,
    excerpt,
    coverImage,
    content,
    status,
    category,
    tags,
  ]);

  const handleDiscardLocalDraft = () => {
    try {
      window.localStorage.removeItem(draftStorageKey);
    } catch {
      // Ignore storage errors
    }
    setTitle(initialData?.title || "");
    setExcerpt(getInitialCustomExcerpt(initialData));
    setCoverImage(initialData?.coverImage || "");
    setContent(initialData?.content || "");
    setStatus(initialData?.status || "published");
    setCategory(initialData?.category || BLOG_CATEGORIES[0]);
    setTags(initialData?.tags || []);
    setHasLocalDraft(false);
    toast.success("Draft Cleared", isEditing ? "Reverted to saved article." : "Cleared unsaved draft.");
  };

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = content.trim() ? calculateReadingTime(content) : 1;

  const handleTitleChange = (val: string) => {
    setTitle(val);
  };

  // Add new category handler
  const handleAddCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    if (!categoriesList.includes(trimmed)) {
      setCategoriesList((prev) => [...prev, trimmed]);
    }
    setCategory(trimmed);
    setNewCategoryName("");
    setCategoryAddedNotice(true);
    setTimeout(() => setCategoryAddedNotice(false), 2500);
  };

  // Tags handlers
  const handleAddTag = () => {
    const cleaned = tagInput.trim().replace(/^#/, "");
    if (!cleaned) return;
    if (!tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setTags((prev) => [...prev, cleaned]);
    }
    setTagInput("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  // Cover image upload handler
  const uploadCoverFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Invalid File", "Please choose a JPG, PNG, or WebP image.");
      return;
    }

    setUploadingImage(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error || `Image upload failed (HTTP ${res.status}).`;
        setError(msg);
        toast.error("Upload Failed", msg);
        return;
      }

      setCoverImage(data.url);
      toast.success("Cover Uploaded", "Featured photo is ready.");
    } catch {
      const msg = "Network error while uploading image.";
      setError(msg);
      toast.error("Upload Error", msg);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCoverInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadCoverFile(file);
    e.target.value = "";
  };

  const handleCoverDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingCover(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadCoverFile(file);
  };

  // Submit Handler
  const handleSave = async (overrideStatus?: BlogStatus) => {
    const targetStatus = overrideStatus || status;
    setError(null);

    if (!title.trim()) {
      const msg = "Please write an article title before saving.";
      setError(msg);
      toast.error("Title Required", msg);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!content.trim()) {
      const msg = "Please write the article body before saving.";
      setError(msg);
      toast.error("Content Required", msg);
      return;
    }

    if (!coverImage.trim()) {
      const msg = "Please upload a featured cover photo for this article.";
      setError(msg);
      toast.error("Cover Image Required", msg);
      return;
    }

    // Use custom summary if provided; otherwise generate clean snippet for cards/meta
    const cleanText = content.replace(/[#*`>_\-[\]]/g, "").trim();
    const autoExcerpt =
      cleanText.slice(0, 155) + (cleanText.length > 155 ? "..." : "");
    const finalExcerpt = excerpt.trim() || autoExcerpt;

    const finalSlug =
      initialData?.slug || generateSlug(title.trim()) || `guide-${Date.now()}`;

    setSaving(true);

    const payload = {
      id: initialData?.id,
      title: title.trim(),
      slug: finalSlug,
      excerpt: finalExcerpt,
      category: category.trim() || BLOG_CATEGORIES[0],
      tags,
      coverImage: coverImage.trim(),
      coverImageAlt: title.trim(),
      content: content.trim(),
      author: {
        name: "WELTRIQ Technical Team",
        role: "Roofing Specialist",
      },
      seoTitle: title.trim(),
      seoDescription: finalExcerpt,
      status: targetStatus,
    };

    try {
      const method = isEditing ? "PUT" : "POST";
      const res = await fetch("/api/admin/blogs", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error || `Failed to save article (HTTP ${res.status}).`;
        setError(msg);
        toast.error("Save Failed", msg);
        setSaving(false);
        return;
      }

      try {
        window.localStorage.removeItem(draftStorageKey);
      } catch {
        // Ignore storage errors
      }

      if (targetStatus === "draft") {
        toast.success(
          "Draft Saved",
          `"${title.trim()}" is saved privately as a draft.`
        );
      } else {
        toast.success(
          isEditing ? "Article Updated" : "Article Published",
          isEditing
            ? `"${title.trim()}" changes are now live.`
            : `"${title.trim()}" is now live on weltriq.in.`
        );
      }

      router.push("/admin/blogs");
      router.refresh();
    } catch {
      const msg = "Network error while saving. Please check your connection.";
      setError(msg);
      toast.error("Network Error", msg);
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 font-sans">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/blogs"
            className="p-2.5 rounded-xl bg-white border border-gray-200 text-gray-500 hover:text-brand-navy hover:bg-gray-50 transition-colors shadow-2xs"
            title="Back to Articles list"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-display uppercase tracking-widest font-bold text-brand-navy bg-brand-yellow/25 px-2.5 py-0.5 rounded-md border border-brand-yellow/40">
                <Sparkles className="w-3 h-3 text-brand-navy" />
                {isEditing ? "Edit Article" : "New Article"}
              </span>
              <span
                className={`text-[10px] font-display uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-md border ${
                  status === "published"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-amber-200 bg-amber-50 text-amber-800"
                }`}
              >
                {status === "published" ? "Published" : "Private Draft"}
              </span>
              {hasLocalDraft && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-sans font-medium px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                  <span>Auto-saved locally</span>
                  <button
                    type="button"
                    onClick={handleDiscardLocalDraft}
                    className="hover:text-brand-navy cursor-pointer"
                    title={isEditing ? "Revert unsaved changes" : "Discard local draft"}
                    aria-label={isEditing ? "Revert unsaved changes" : "Discard local draft"}
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-display uppercase tracking-tight text-brand-navy">
              {isEditing
                ? title.trim() || "Edit Blog Article"
                : "Create Blog Article"}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isEditing && initialData?.status === "published" && initialData.slug && (
            <Link
              href={`/blog/${initialData.slug}`}
              target="_blank"
              className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-brand-navy text-xs font-display uppercase tracking-wider font-bold transition-colors inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Live</span>
            </Link>
          )}

          <Link
            href="/admin/blogs"
            className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-display uppercase tracking-wider font-bold transition-colors"
          >
            Cancel
          </Link>

          <Button
            type="button"
            variant="primary"
            disabled={saving}
            onClick={() => handleSave()}
            className="px-5 py-2.5 rounded-xl bg-brand-yellow hover:bg-[#F3B81F] text-brand-navy text-xs font-display uppercase tracking-wider font-bold shadow-xs hover:shadow-sm cursor-pointer"
          >
            {status === "draft" ? (
              <>
                <Save className="w-3.5 h-3.5 mr-1.5 text-brand-navy" />
                <span>{saving ? "Saving..." : "Save Draft"}</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5 mr-1.5 text-brand-navy" />
                <span>
                  {saving
                    ? "Saving..."
                    : isEditing
                      ? "Update Article"
                      : "Publish Article"}
                </span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Inline Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-sans font-medium flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 8 + 4 Two-Column Editorial Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Writing & Visual Canvas */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Headline & Short Summary */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 sm:p-6 space-y-5">
            <div>
              <label className="block text-xs font-display uppercase tracking-wider font-bold text-brand-navy mb-2">
                Article Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., Stone-Coated Steel vs Clay Roof Tiles in Kerala's Monsoon"
                className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-lg sm:text-xl font-display font-normal tracking-wide text-brand-navy placeholder:text-gray-400 focus:outline-none focus:border-brand-navy bg-gray-50/40"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-display uppercase tracking-wider font-bold text-brand-navy">
                  Key Summary / Excerpt
                </label>
                <span className="text-[11px] text-gray-400 font-sans">
                  Optional • Shown on article cards &amp; summary box
                </span>
              </div>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Write a 1–2 sentence takeaway for homeowners (leave blank to auto-summarize from your opening paragraph)..."
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-sans text-brand-navy placeholder:text-gray-400 focus:outline-none focus:border-brand-navy bg-gray-50/40 resize-y"
              />
            </div>
          </div>

          {/* Card 2: Drag & Drop Cover Photo */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-display uppercase tracking-wider font-bold text-brand-navy">
                  Featured Cover Photo <span className="text-red-500">*</span>
                </h3>
                <p className="text-xs text-gray-500 font-sans mt-0.5">
                  Drag and drop a landscape roof image or click below to upload.
                </p>
              </div>
              <span className="text-[11px] text-gray-500 font-sans bg-gray-50 px-2.5 py-1 rounded border border-gray-200">
                16:9 Recommended
              </span>
            </div>

            {!coverImage ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingCover(true);
                }}
                onDragLeave={() => setIsDraggingCover(false)}
                onDrop={handleCoverDrop}
                className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center transition-colors ${
                  isDraggingCover
                    ? "border-brand-yellow bg-brand-yellow/10"
                    : "border-gray-300 bg-gray-50/50 hover:border-brand-navy/40"
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-brand-yellow/20 text-brand-navy flex items-center justify-center mx-auto mb-3">
                  <UploadCloud className="w-6 h-6 text-brand-navy" />
                </div>
                <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-navy hover:bg-brand-navy/90 text-white text-xs font-display uppercase tracking-wider font-bold transition-colors shadow-xs">
                  <UploadCloud className="w-4 h-4 text-brand-yellow" />
                  <span>
                    {uploadingImage ? "Uploading Photo..." : "Upload Cover Photo"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverInputChange}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-gray-400 font-sans mt-2.5">
                  Drag &amp; drop here, or browse (JPG, PNG, WebP up to 5MB)
                </p>
              </div>
            ) : (
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 shadow-xs">
                <Image
                  src={coverImage}
                  alt={title || "Featured cover preview"}
                  fill
                  className="object-cover"
                  unoptimized
                />
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <label className="px-3 py-1.5 rounded-lg bg-brand-navy/90 hover:bg-brand-navy text-white text-[11px] font-display uppercase tracking-wider font-bold cursor-pointer shadow-sm">
                    <span>{uploadingImage ? "Uploading..." : "Replace"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverInputChange}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="w-8 h-8 rounded-lg bg-brand-navy/90 hover:bg-red-600 text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer"
                    title="Remove image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-brand-navy/85 text-white text-[10px] font-display uppercase font-bold">
                  Cover Preview
                </span>
              </div>
            )}
          </div>

          {/* Card 3: Formatted Markdown Editor & Live Preview */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
            {/* Composer Header + Write / Preview Toggle */}
            <div className="px-5 sm:px-6 py-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 bg-gray-50/40">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditorTab("write")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-display uppercase tracking-wider font-bold transition-colors cursor-pointer ${
                    editorTab === "write"
                      ? "bg-brand-navy text-white"
                      : "bg-white border border-gray-200 text-brand-navy/70 hover:text-brand-navy"
                  }`}
                >
                  <PenLine className="w-3.5 h-3.5" />
                  <span>Write</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTab("preview")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-display uppercase tracking-wider font-bold transition-colors cursor-pointer ${
                    editorTab === "preview"
                      ? "bg-brand-navy text-white"
                      : "bg-white border border-gray-200 text-brand-navy/70 hover:text-brand-navy"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Live Preview</span>
                </button>
              </div>

              <div className="flex items-center gap-3 text-xs text-gray-500 font-sans">
                <span>{wordCount} words</span>
                <span className="text-gray-300">•</span>
                <span className="inline-flex items-center gap-1 font-medium text-brand-navy">
                  <Clock className="w-3.5 h-3.5 text-brand-yellow" />
                  {readingMinutes} min read
                </span>
              </div>
            </div>

            {/* Editor Body OR Live Preview */}
            <div className="p-5 sm:p-6">
              {editorTab === "write" ? (
                <textarea
                  rows={16}
                  data-lenis-prevent
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={`Write your full roofing guide here...\n\n## Why Truss Ventilation Matters\nExplain key structural details cleanly...\n\n- Use ## headings to auto-build the Table of Contents`}
                  className="w-full px-4 py-4 rounded-xl border border-gray-200 text-sm sm:text-base font-sans text-brand-navy placeholder:text-gray-400 focus:outline-none focus:border-brand-navy bg-gray-50/30 leading-relaxed resize-y overflow-y-auto overscroll-contain"
                />
              ) : (
                <div className="rounded-xl bg-brand-island-spice/50 border border-brand-navy/10 p-6 sm:p-8 min-h-[380px]">
                  {content.trim() ? (
                    <BlogArticleBody content={content} />
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-sm text-gray-400 font-sans">
                      Switch to Write and add your article content to preview it here.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR: Settings, Categories, Author & SEO */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* Card 1: Publish Status */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-4">
            <h3 className="text-xs font-display uppercase tracking-wider font-bold text-brand-navy">
              Visibility &amp; Status
            </h3>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-gray-100">
              <button
                type="button"
                onClick={() => setStatus("published")}
                className={`py-2 px-3 rounded-lg text-xs font-display uppercase tracking-wider font-bold transition-all cursor-pointer ${
                  status === "published"
                    ? "bg-brand-navy text-white shadow-xs"
                    : "text-gray-600 hover:text-brand-navy"
                }`}
              >
                Published
              </button>
              <button
                type="button"
                onClick={() => setStatus("draft")}
                className={`py-2 px-3 rounded-lg text-xs font-display uppercase tracking-wider font-bold transition-all cursor-pointer ${
                  status === "draft"
                    ? "bg-brand-navy text-white shadow-xs"
                    : "text-gray-600 hover:text-brand-navy"
                }`}
              >
                Draft
              </button>
            </div>

            <p className="text-xs text-gray-500 font-sans leading-relaxed">
              {status === "published"
                ? "Publicly visible on weltriq.in/blog and included in sitemap.xml."
                : "Saved privately inside Admin. Visitors will not see drafts."}
            </p>
          </div>

          {/* Card 2: Category & Tags */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-5">
            {/* Category Selector + Quick Add */}
            <div className="space-y-3">
              <label className="block text-xs font-display uppercase tracking-wider font-bold text-brand-navy">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-sans font-medium text-brand-navy focus:outline-none focus:border-brand-navy bg-gray-50/40"
              >
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  placeholder="New category..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-gray-200 text-xs font-sans text-brand-navy placeholder:text-gray-400 focus:outline-none focus:border-brand-navy bg-gray-50/40"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  disabled={!newCategoryName.trim()}
                  className="px-3 py-2 rounded-xl bg-brand-navy hover:bg-brand-navy/90 disabled:opacity-40 text-white text-xs font-display uppercase tracking-wider font-bold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
              {categoryAddedNotice && (
                <div className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>Category added &amp; selected.</span>
                </div>
              )}
            </div>

            {/* Topic Tags Chips */}
            <div className="pt-4 border-t border-gray-100 space-y-2.5">
              <label className="flex items-center gap-1.5 text-xs font-display uppercase tracking-wider font-bold text-brand-navy">
                <TagIcon className="w-3.5 h-3.5 text-brand-yellow" />
                <span>Topic Tags</span>
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="e.g., Kerala Monsoon, Stone Coated"
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-gray-200 text-xs font-sans text-brand-navy placeholder:text-gray-400 focus:outline-none focus:border-brand-navy bg-gray-50/40"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  disabled={!tagInput.trim()}
                  className="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 disabled:opacity-40 text-brand-navy text-xs font-display uppercase font-bold cursor-pointer shrink-0"
                >
                  Add
                </button>
              </div>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-island-spice border border-brand-navy/15 text-xs font-sans text-brand-navy"
                    >
                      <span>#{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="text-brand-navy/50 hover:text-red-600 cursor-pointer"
                        aria-label={`Remove ${tag}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
