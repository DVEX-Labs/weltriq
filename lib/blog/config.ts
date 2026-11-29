/**
 * WELTRIQ Blog Configuration Constants & Editorial Parsing Helpers
 */

export const HOME_BLOG_MAX_COUNT = 3;
export const BLOG_PAGE_SIZE = 9;

export const BLOG_CATEGORIES = [
  "Material Guides",
  "Project Planning",
  "Technical Insights",
  "Maintenance & Care",
  "Commercial Roofing",
  "Residential Roofing",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export type BlogBlock =
  | { type: "h2" | "h3" | "h4" | "p" | "blockquote"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "image"; src: string; alt: string };

const DASH_BULLET_RE = /^[-*–]\s+/;
const UNICODE_BULLET_RE = /[•●▪◦‣]/;
const NUMBERED_LIST_RE = /^\d+[.)]\s+/;

/**
 * Generate a clean, SEO-friendly slug from an article title.
 */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Deterministic anchor ID for article headings (shared between body & Table of Contents).
 */
export function headingToId(text: string, index: number): string {
  const base = generateSlug(text.replace(/[*`[\]]/g, ""));
  return base ? `${base}-${index}` : `section-${index}`;
}

function splitUnicodeBullets(
  line: string
): { prefix?: string; bullets: string[] } | null {
  if (!UNICODE_BULLET_RE.test(line)) return null;
  const startsWithBullet = /^[•●▪◦‣]/.test(line.trim());
  const parts = line
    .split(/\s*[•●▪◦‣]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;
  if (!startsWithBullet && parts.length > 1) {
    return { prefix: parts[0], bullets: parts.slice(1) };
  }
  return { bullets: parts };
}

/**
 * Only promote short title-like plain lines sitting directly above a bullet/numbered list
 * so ordinary sentences at the end of an article never become headings by mistake.
 */
function isSafeListHeading(text: string): boolean {
  if (text.length < 4 || text.length > 60) return false;
  if (!/^[A-Z]/.test(text)) return false;
  if (/[.,?!;:]$/.test(text)) return false;
  if (/[*[\]`#>]/.test(text)) return false;
  const words = text.split(/\s+/).filter(Boolean);
  return words.length >= 2 && words.length <= 7;
}

/**
 * Shared parser turning plain copy-pasted text or Markdown into structured editorial blocks.
 */
export function parseBlogBlocks(raw: string): BlogBlock[] {
  const lines = raw.split(/\r?\n/);
  const blocks: BlogBlock[] = [];

  const appendBullets = (newItems: string[]) => {
    const prev = blocks[blocks.length - 1];
    if (prev?.type === "ul") {
      prev.items.push(...newItems);
    } else {
      blocks.push({ type: "ul", items: newItems });
    }
  };

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      blocks.push({ type: "h2", text: trimmed.slice(3).trim() });
      i++;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      blocks.push({ type: "h3", text: trimmed.slice(4).trim() });
      i++;
      continue;
    }

    if (trimmed.startsWith("#### ")) {
      blocks.push({ type: "h4", text: trimmed.slice(5).trim() });
      i++;
      continue;
    }

    const imgMatch = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
    if (imgMatch) {
      blocks.push({ type: "image", alt: imgMatch[1], src: imgMatch[2] });
      i++;
      continue;
    }

    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [trimmed.slice(2).trim()];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith("> ")) {
        i++;
        quoteLines.push(lines[i].trim().slice(2).trim());
      }
      blocks.push({ type: "blockquote", text: quoteLines.join(" ") });
      i++;
      continue;
    }

    const unicodeParsed = splitUnicodeBullets(trimmed);
    if (unicodeParsed) {
      if (unicodeParsed.prefix) {
        blocks.push({ type: "p", text: unicodeParsed.prefix });
      }
      appendBullets(unicodeParsed.bullets);
      i++;
      continue;
    }

    if (DASH_BULLET_RE.test(trimmed)) {
      const items: string[] = [trimmed.replace(DASH_BULLET_RE, "").trim()];
      while (i + 1 < lines.length && DASH_BULLET_RE.test(lines[i + 1].trim())) {
        i++;
        items.push(lines[i].trim().replace(DASH_BULLET_RE, "").trim());
      }
      appendBullets(items);
      i++;
      continue;
    }

    if (NUMBERED_LIST_RE.test(trimmed)) {
      const items: string[] = [trimmed.replace(NUMBERED_LIST_RE, "").trim()];
      while (
        i + 1 < lines.length &&
        NUMBERED_LIST_RE.test(lines[i + 1].trim())
      ) {
        i++;
        items.push(lines[i].trim().replace(NUMBERED_LIST_RE, "").trim());
      }
      blocks.push({ type: "ol", items });
      i++;
      continue;
    }

    blocks.push({ type: "p", text: trimmed });
    i++;
  }

  // Promote safe short titles immediately preceding lists into crisp H2 section headings
  return blocks.map((block, index) => {
    const next = blocks[index + 1];
    if (
      block.type === "p" &&
      (next?.type === "ul" || next?.type === "ol") &&
      isSafeListHeading(block.text)
    ) {
      return { type: "h2", text: block.text };
    }
    return block;
  });
}

/**
 * Extract H2 and H3 headings (including promoted list headings) for auto Table of Contents.
 */
export function extractBlogHeadings(raw: string): BlogHeading[] {
  const blocks = parseBlogBlocks(raw);
  const headings: BlogHeading[] = [];
  let idx = 0;

  for (const block of blocks) {
    if (block.type === "h2" || block.type === "h3") {
      headings.push({
        id: headingToId(block.text, idx++),
        text: block.text,
        level: block.type === "h2" ? 2 : 3,
      });
    }
  }

  return headings;
}

/**
 * Calculate estimated reading time in minutes based on ~200 wpm.
 */
export function calculateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(words / 200);
  return Math.max(1, minutes);
}
