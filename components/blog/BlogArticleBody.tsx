import React from "react";
import Image from "next/image";
import { headingToId, parseBlogBlocks } from "@/lib/blog/config";

interface BlogArticleBodyProps {
  content: string;
  className?: string;
}

/**
 * Safe editorial parser for WELTRIQ blog content.
 * Uses crisp Garet Book (400) + Bakbak One (400, no faux-bold) for clean readability.
 */
export function BlogArticleBody({ content, className = "" }: BlogArticleBodyProps) {
  const blocks = parseBlogBlocks(content);
  let headingCounter = 0;

  return (
    <article
      className={`space-y-5 font-sans text-brand-navy/85 leading-[1.8] text-base sm:text-[17px] ${className}`}
    >
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "h2": {
            const anchorId = headingToId(block.text, headingCounter++);
            return (
              <h2
                key={idx}
                id={anchorId}
                className="scroll-mt-10 text-xl sm:text-2xl font-display font-normal uppercase text-brand-navy pt-7 first:pt-0 pb-2.5 border-b border-brand-navy/10 tracking-wide leading-tight flex items-center gap-3"
              >
                <span
                  className="w-1.5 h-5 sm:h-6 rounded-full bg-brand-yellow shrink-0"
                  aria-hidden="true"
                />
                <span>{renderInline(block.text)}</span>
              </h2>
            );
          }
          case "h3": {
            const anchorId = headingToId(block.text, headingCounter++);
            return (
              <h3
                key={idx}
                id={anchorId}
                className="scroll-mt-10 text-lg sm:text-xl font-display font-normal uppercase text-brand-navy pt-4 first:pt-0 tracking-wide leading-snug"
              >
                {renderInline(block.text)}
              </h3>
            );
          }
          case "h4":
            return (
              <h4
                key={idx}
                className="text-base sm:text-lg font-display font-normal uppercase text-brand-navy pt-3 tracking-wide"
              >
                {renderInline(block.text)}
              </h4>
            );
          case "blockquote":
            return (
              <blockquote
                key={idx}
                className="border-l-4 border-brand-yellow pl-5 pr-4 py-4 my-6 italic text-brand-navy/90 bg-brand-island-spice rounded-r-2xl border-y border-r border-brand-navy/8 font-sans shadow-2xs"
              >
                {renderInline(block.text)}
              </blockquote>
            );
          case "ul":
            return (
              <ul key={idx} className="space-y-3.5 my-4 pl-1 list-none">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-3">
                    <span
                      className="w-2 h-2 rounded-full bg-brand-yellow ring-4 ring-brand-yellow/15 mt-2.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="leading-[1.8]">{renderListItem(item)}</span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={idx} className="space-y-3.5 my-4 pl-1 list-none">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-3">
                    <span className="text-xs font-display font-normal text-brand-navy bg-brand-yellow/25 border border-brand-yellow/40 px-2 py-0.5 rounded-md shrink-0 mt-1">
                      {String(itemIdx + 1).padStart(2, "0")}
                    </span>
                    <span className="leading-[1.8]">{renderListItem(item)}</span>
                  </li>
                ))}
              </ol>
            );
          case "image":
            return (
              <figure
                key={idx}
                className="my-8 rounded-2xl overflow-hidden border border-brand-navy/10 bg-brand-white shadow-sm"
              >
                <div className="relative aspect-video w-full bg-neutral-100">
                  <Image
                    src={block.src}
                    alt={block.alt || "Article illustration"}
                    fill
                    sizes="(max-width: 1024px) 100vw, 760px"
                    className="object-cover"
                  />
                </div>
                {block.alt && (
                  <figcaption className="text-center text-xs text-brand-navy/65 px-4 py-3 italic bg-brand-island-spice/60 border-t border-brand-navy/8">
                    {block.alt}
                  </figcaption>
                )}
              </figure>
            );
          case "p":
          default:
            return (
              <p key={idx} className="leading-[1.8]">
                {renderInline(block.text)}
              </p>
            );
        }
      })}
    </article>
  );
}

/**
 * Highlights plain "Term (optional details): description" bullets cleanly using readable
 * Garet Book + subtle Brand Yellow highlight instead of heavy Garet-Heavy (800) weight.
 */
function renderListItem(text: string): React.ReactNode {
  if (!text.includes("**")) {
    const labelMatch = text.match(/^([^:]{2,70}):(\s+.*)$/);
    if (labelMatch && !/^https?$/i.test(labelMatch[1].trim())) {
      const fullLabel = labelMatch[1];
      const parenMatch = fullLabel.match(/^(.+?)(\s*\([^)]+\))$/);
      const coreTerm = parenMatch ? parenMatch[1].trim() : fullLabel.trim();
      const parenSuffix = parenMatch ? parenMatch[2] : "";

      return (
        <>
          <strong className="font-normal text-brand-navy bg-brand-yellow/25 px-1.5 py-0.5 rounded-md">
            {coreTerm}
          </strong>
          {parenSuffix && (
            <span className="text-brand-navy/75">{parenSuffix}</span>
          )}
          <span className="text-brand-navy/90">:</span>
          {renderInline(labelMatch[2])}
        </>
      );
    }
  }
  return renderInline(text);
}

function renderInline(text: string): React.ReactNode {
  const regex = /(\*\*.*?\*\*|\*.*?\*|\[.*?\]\(.*?\))/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong
          key={index}
          className="font-normal text-brand-navy bg-brand-yellow/20 px-1 py-0.5 rounded"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }

    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
    if (linkMatch) {
      const isExternal = linkMatch[2].startsWith("http");
      return (
        <a
          key={index}
          href={linkMatch[2]}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="text-brand-navy underline decoration-brand-yellow decoration-2 underline-offset-4 hover:text-brand-navy/80 transition-colors"
        >
          {linkMatch[1]}
        </a>
      );
    }

    return part;
  });
}
