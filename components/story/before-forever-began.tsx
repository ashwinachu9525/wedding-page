"use client";

import React, { useState } from "react";
import { Heart, X, ChevronLeft, ChevronRight } from "lucide-react";
import { ScrollReveal } from "@/components/effects/ScrollExperience";

export interface ChildhoodPhotoItem {
  url: string;
  caption?: string;
}

/**
 * Parse childhoodPhotosJson — supports either an array of { url, caption } objects
 * or a plain array of URL strings.
 */
export function parseChildhoodPhotos(raw?: string | null): ChildhoodPhotoItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => {
        if (typeof item === "string") {
          return item.trim() ? { url: item.trim(), caption: "" } : null;
        }
        if (item && typeof item === "object" && typeof item.url === "string" && item.url.trim()) {
          return {
            url: item.url.trim(),
            caption: typeof item.caption === "string" ? item.caption.trim() : "",
          };
        }
        return null;
      })
      .filter((item): item is ChildhoodPhotoItem => item !== null);
  } catch {
    return [];
  }
}

interface BeforeForeverBeganProps {
  enabled?: boolean;
  title?: string;
  caption?: string;
  photos: ChildhoodPhotoItem[];
}

const POLAROID_TILTS = [
  "-rotate-2",
  "rotate-2",
  "-rotate-1",
  "rotate-1",
  "-rotate-3",
  "rotate-2",
  "-rotate-1",
  "rotate-3",
  "-rotate-2",
];

const TAPE_TILTS = [
  "-rotate-3",
  "rotate-2",
  "rotate-1",
  "-rotate-2",
  "rotate-3",
  "-rotate-1",
];

export function BeforeForeverBegan({
  enabled = false,
  title = "Before Forever Began",
  caption = "Little did we know...",
  photos,
}: BeforeForeverBeganProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  if (!enabled || !photos || photos.length === 0) {
    return null;
  }

  const displayTitle = title?.trim() || "Before Forever Began";
  const displayCaption = caption?.trim() || "Little did we know...";
  const count = photos.length;
  const isHorizontalStrip = count > 9;

  // Choose a mobile-compact layout that fits within a single viewport without excessive vertical scrolling
  const gridClass =
    count === 1
      ? "flex justify-center"
      : count === 2
      ? "grid grid-cols-2 gap-3.5 sm:gap-8 max-w-xl mx-auto items-center"
      : count === 3
      ? "grid grid-cols-3 gap-2 sm:gap-6 max-w-3xl mx-auto items-center"
      : count === 4
      ? "grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 max-w-3xl mx-auto items-center"
      : count <= 9
      ? "grid grid-cols-3 gap-2 sm:gap-4 max-w-2xl mx-auto items-center"
      : "flex overflow-x-auto snap-x snap-mandatory gap-3.5 sm:gap-5 pb-3 px-2 -mx-2 scrollbar-hide";

  const renderPolaroid = (photo: ChildhoodPhotoItem, idx: number) => {
    const tiltClass = POLAROID_TILTS[idx % POLAROID_TILTS.length];
    const tapeTiltClass = TAPE_TILTS[idx % TAPE_TILTS.length];
    const isSingle = count === 1;
    const isCompactGrid = count >= 3 && count <= 9;

    return (
      <ScrollReveal
        key={`${photo.url}-${idx}`}
        delay={Math.min(idx * 0.06, 0.36)}
        yOffset={18}
        className={
          isSingle
            ? "w-full max-w-[285px] sm:max-w-[350px]"
            : isHorizontalStrip
            ? "shrink-0 w-[165px] sm:w-[210px] snap-center"
            : "w-full"
        }
      >
        <button
          type="button"
          onClick={() => setLightboxIdx(idx)}
          aria-label={photo.caption ? `View childhood photo: ${photo.caption}` : `View childhood photo ${idx + 1}`}
          className={`group relative w-full text-left bg-[#FFFDFA] border border-[#E7DEC8] rounded-[2px] shadow-[0_10px_28px_rgba(45,35,24,0.13)] transition-all duration-300 ease-out hover:rotate-0 hover:scale-[1.03] hover:shadow-[0_16px_36px_rgba(45,35,24,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C755C] ${tiltClass} ${
            isCompactGrid
              ? "p-1.5 pb-5 sm:p-2.5 sm:pb-7"
              : "p-2.5 pb-7 sm:p-3.5 sm:pb-9"
          }`}
        >
          {/* Vintage masking tape strip */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 w-10 sm:w-14 h-3.5 sm:h-4 bg-[#E6DAC5]/80 border-x border-[#D5C6AC]/60 shadow-[0_1px_2px_rgba(0,0,0,0.06)] z-10 ${tapeTiltClass}`}
          />

          {/* Photo frame with vintage film treatment */}
          <div
            className={`relative w-full overflow-hidden bg-[#EAE1D3] ${
              isSingle ? "aspect-square" : "aspect-[4/4.2]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.url}
              alt={photo.caption || `Childhood memory ${idx + 1}`}
              loading="lazy"
              className="w-full h-full object-cover sepia-[0.16] contrast-[1.04] saturate-[0.9] brightness-[1.02] transition-transform duration-500 group-hover:scale-[1.02]"
            />
            {/* Subtle warm film grain / vignette overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3B2A1A]/15 via-transparent to-[#FFF7E8]/15 mix-blend-multiply"
            />
          </div>

          {/* Per-photo handwritten caption at bottom of Polaroid */}
          {photo.caption ? (
            <p
              className={`mt-1.5 sm:mt-2 text-center text-[#3D3127] leading-tight truncate px-1 ${
                isCompactGrid ? "text-sm sm:text-lg" : "text-lg sm:text-2xl"
              }`}
              style={{ fontFamily: "'Caveat', 'Sacramento', 'Whisper', cursive" }}
            >
              {photo.caption}
            </p>
          ) : (
            <div className={isCompactGrid ? "h-2 sm:h-3" : "h-3 sm:h-4"} />
          )}
        </button>
      </ScrollReveal>
    );
  };

  return (
    <section
      id="before-forever"
      aria-label={displayTitle}
      className="relative w-full bg-[#F5EFE6] text-[#2E2620] py-12 sm:py-16 px-4 sm:px-8 border-y border-[#E5DAC8]/80 overflow-hidden"
    >
      {/* Subtle warm vignette & paper feel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(196,177,150,0.18)_100%)]"
      />

      <div className="relative max-w-4xl mx-auto space-y-6 sm:space-y-8">
        {/* Elegant Serif Header */}
        <ScrollReveal className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 text-[#8C755C]">
            <span className="w-6 h-[1px] bg-[#8C755C]/40" />
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] font-medium">
              Childhood Memories
            </span>
            <span className="w-6 h-[1px] bg-[#8C755C]/40" />
          </div>
          <h2 className="font-serif text-2xl sm:text-4xl tracking-wide text-[#2E2620] font-normal">
            {displayTitle}
          </h2>
        </ScrollReveal>

        {/* Polaroid Showcase */}
        <div className={gridClass}>
          {photos.map((photo, idx) => renderPolaroid(photo, idx))}
        </div>

        {isHorizontalStrip && (
          <p className="text-center text-[11px] uppercase tracking-[0.2em] text-[#7D6B59]">
            Swipe to view all {count} memories &rarr;
          </p>
        )}

        {/* Handwritten Caption */}
        <ScrollReveal delay={0.12} yOffset={12} className="text-center pt-1">
          <div className="inline-flex items-center gap-2 text-[#5A4B3E]">
            <Heart className="w-3.5 h-3.5 text-[#A47E5E] opacity-75" />
            <p
              className="text-2xl sm:text-3xl tracking-wide"
              style={{ fontFamily: "'Caveat', 'Sacramento', 'Whisper', cursive" }}
            >
              {displayCaption}
            </p>
            <Heart className="w-3.5 h-3.5 text-[#A47E5E] opacity-75" />
          </div>
        </ScrollReveal>
      </div>

      {/* Tap-to-Enlarge Vintage Lightbox */}
      {lightboxIdx !== null && photos[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative bg-[#FFFDFA] p-3 pb-10 sm:p-4 sm:pb-12 rounded-[2px] shadow-2xl max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close photo"
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-[#2E2620] text-[#FAF8F5] flex items-center justify-center shadow-lg hover:bg-black transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative w-full aspect-square bg-[#EAE1D3] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photos[lightboxIdx].url}
                alt={photos[lightboxIdx].caption || "Childhood memory"}
                className="w-full h-full object-contain sepia-[0.12] contrast-[1.03]"
              />
            </div>

            {photos[lightboxIdx].caption && (
              <p
                className="mt-3 text-center text-2xl sm:text-3xl text-[#3D3127]"
                style={{ fontFamily: "'Caveat', 'Sacramento', 'Whisper', cursive" }}
              >
                {photos[lightboxIdx].caption}
              </p>
            )}

            {photos.length > 1 && (
              <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-1 pointer-events-none">
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)}
                  aria-label="Previous photo"
                  className="pointer-events-auto w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/75 transition-colors -ml-2"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                  aria-label="Next photo"
                  className="pointer-events-auto w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/75 transition-colors -mr-2"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
