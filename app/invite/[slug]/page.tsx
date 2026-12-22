"use client";

import React, { useState, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getInvitationBySlug, InvitationData } from "@/lib/mock-storage";
import { Sparkles, MessageCircle, Gift } from "lucide-react";
import { getFontPairingById } from "@/lib/fonts";

import { Navbar } from "@/components/navbar/navbar";
import { Hero } from "@/components/hero/hero";
import { Story, parseStory, type StoryData } from "@/components/story/story";
import { BeforeForeverBegan, parseChildhoodPhotos } from "@/components/story/before-forever-began";
import { EventSection } from "@/components/event/event";
import { WeddingJsonLd } from "@/components/seo/json-ld";
import { Envelope, EnvelopeTemplate } from "@/components/envelope/Envelope";
import { ScrollProgressBar } from "@/components/effects/ScrollExperience";
import { MotionConfig } from "framer-motion";

const GallerySection = dynamic(() => import("@/components/gallery/gallery").then((m) => m.GallerySection));
const FooterSection = dynamic(() => import("@/components/footer/footer").then((m) => m.FooterSection));
const RSVPModal = dynamic(() => import("@/components/rsvp/rsvp-modal").then((m) => m.RSVPModal), { ssr: false });
const GiftRegistryModal = dynamic(() => import("@/components/registry/gift-registry-modal").then((m) => m.GiftRegistryModal), { ssr: false });
const AdBanner = dynamic(() => import("@/components/AdBanner"), { ssr: false });
const LoveTouchEffects = dynamic(() => import("@/components/effects/love-touch-effects").then((m) => m.LoveTouchEffects), { ssr: false });

type ThemeKey =
  | "alabaster"
  | "velvet"
  | "emerald"
  | "rose"
  | "marigold"
  | "mysore"
  | "crimson"
  | "ivory"
  | "peacock"
  | "lotus"
  | "sandalwood"
  | "banarasi"
  | "hindu_royal"
  | "arabic_royal"
  | "arabic_andalus"
  | "arabic_desert"
  | "arabic_ottoman"
  | "arabic_mashrabiya"
  | "christian_royal"
  | "glass_aurora"
  | "glass_obsidian"
  | "romantic_blush"
  | "romantic_lavender"
  | "champagne_pearl";

const THEME_STYLES: Record<
  ThemeKey,
  { bg: string; text: string; accent: string; buttonBg: string }
> = {
  alabaster: { bg: "bg-[#FAF8F5]", text: "text-[#22201E]", accent: "text-[#9E8B73]", buttonBg: "bg-[#22201E] text-[#FAF8F5] hover:bg-[#3A3632]" },
  velvet: { bg: "bg-[#141311]", text: "text-[#FAF8F5]", accent: "text-[#D4AF37]", buttonBg: "bg-[#D4AF37] text-[#141311] hover:bg-[#E6C35C]" },
  emerald: { bg: "bg-[#0B1D16]", text: "text-[#FAF8F5]", accent: "text-[#D4AF37]", buttonBg: "bg-[#D4AF37] text-[#0B1D16] hover:bg-[#E6C35C]" },
  rose: { bg: "bg-[#FFF8F8]", text: "text-[#4A1D24]", accent: "text-[#B85D6B]", buttonBg: "bg-[#B85D6B] text-white hover:bg-[#A34B58]" },
  marigold: { bg: "bg-[#1A0E04]", text: "text-[#FFF6ED]", accent: "text-[#E8984E]", buttonBg: "bg-[#E8984E] text-[#1A0E04] hover:bg-[#F3AC6B]" },
  mysore: { bg: "bg-[#060D18]", text: "text-[#F3EAD8]", accent: "text-[#C5A059]", buttonBg: "bg-[#C5A059] text-[#060D18] hover:bg-[#D6B36E]" },
  crimson: { bg: "bg-[#240609]", text: "text-[#FCEEE3]", accent: "text-[#E6C280]", buttonBg: "bg-[#E6C280] text-[#240609] hover:bg-[#F2D194]" },
  ivory: { bg: "bg-[#FFFFFF]", text: "text-[#1F1D1A]", accent: "text-[#888178]", buttonBg: "bg-[#1F1D1A] text-white hover:bg-[#383532]" },
  peacock: { bg: "bg-[#06181D]", text: "text-[#E8F8FA]", accent: "text-[#57CC99]", buttonBg: "bg-[#38A3A5] text-[#06181D] hover:bg-[#57CC99]" },
  lotus: { bg: "bg-[#FFF0F5]", text: "text-[#5C1D34]", accent: "text-[#D8829D]", buttonBg: "bg-[#D8829D] text-white hover:bg-[#C46884]" },
  sandalwood: { bg: "bg-[#1C1510]", text: "text-[#F3E6DA]", accent: "text-[#C19A6B]", buttonBg: "bg-[#C19A6B] text-[#1C1510] hover:bg-[#D3AD7F]" },
  banarasi: { bg: "bg-[#130822]", text: "text-[#F8F2FF]", accent: "text-[#D4AF37]", buttonBg: "bg-[#D4AF37] text-[#130822] hover:bg-[#E6C35C]" },
  hindu_royal: {
    bg: "bg-[#2D0A0E] relative before:absolute before:inset-0 before:pointer-events-none before:bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.06)_1px,transparent_1px)] before:bg-[size:24px_24px]",
    text: "text-[#FAF8F5]",
    accent: "text-[#FF9933]",
    buttonBg: "bg-[#FF9933] text-[#2D0A0E] hover:bg-[#E68A2E] font-bold"
  },
  arabic_royal: {
    bg: "bg-[#061B1C] relative before:absolute before:inset-0 before:pointer-events-none before:bg-[radial-gradient(circle_at_center,rgba(230,194,128,0.05)_1px,transparent_1px)] before:bg-[size:32px_32px]",
    text: "text-[#FAF8F5]",
    accent: "text-[#E6C280]",
    buttonBg: "bg-[#E6C280] text-[#061B1C] hover:bg-[#D6B36E] font-bold"
  },
  arabic_andalus: {
    bg: "bg-[#FAF6EE] relative before:absolute before:inset-0 before:pointer-events-none before:bg-[radial-gradient(circle_at_center,rgba(140,59,43,0.04)_1px,transparent_1px)] before:bg-[size:28px_28px]",
    text: "text-[#2A1E17]",
    accent: "text-[#8C3B2B]",
    buttonBg: "bg-[#8C3B2B] text-[#FAF6EE] hover:bg-[#702D20] font-bold"
  },
  arabic_desert: {
    bg: "bg-gradient-to-b from-[#F5E9DA] via-[#F2E2CE] to-[#EAD5BC]",
    text: "text-[#3A241E]",
    accent: "text-[#9E4758]",
    buttonBg: "bg-gradient-to-r from-[#9E4758] to-[#B87333] text-white hover:opacity-95 font-bold"
  },
  arabic_ottoman: {
    bg: "bg-[#0B162C] relative before:absolute before:inset-0 before:pointer-events-none before:bg-[radial-gradient(circle_at_center,rgba(46,196,182,0.06)_1px,transparent_1px)] before:bg-[size:26px_26px]",
    text: "text-[#F4F7FA]",
    accent: "text-[#2EC4B6]",
    buttonBg: "bg-[#2EC4B6] text-[#0B162C] hover:bg-[#48D8CA] font-bold"
  },
  arabic_mashrabiya: {
    bg: "bg-[#F8FAF9] relative before:absolute before:inset-0 before:pointer-events-none before:bg-[radial-gradient(circle_at_center,rgba(15,81,50,0.05)_1px,transparent_1px)] before:bg-[size:22px_22px]",
    text: "text-[#1A2E25]",
    accent: "text-[#0F5132]",
    buttonBg: "bg-[#0F5132] text-white hover:bg-[#0A3A23] font-bold"
  },
  christian_royal: {
    bg: "bg-[#FAF9F6] relative before:absolute before:inset-0 before:pointer-events-none before:bg-[radial-gradient(circle_at_center,rgba(163,180,200,0.08)_1px,transparent_1px)] before:bg-[size:20px_20px]",
    text: "text-[#2B3E50]",
    accent: "text-[#B0C4DE]",
    buttonBg: "bg-[#2B3E50] text-[#FAF9F6] hover:bg-[#3D5A75] font-bold"
  },
  glass_aurora: {
    bg: "bg-gradient-to-br from-[#F4F7FB] via-[#EDF2F7] to-[#E6EEF8] backdrop-blur-xl",
    text: "text-[#1E293B]",
    accent: "text-[#4F46E5]",
    buttonBg: "bg-white/70 backdrop-blur-md border border-slate-300/80 text-[#1E293B] hover:bg-white shadow-sm"
  },
  glass_obsidian: {
    bg: "bg-gradient-to-br from-[#0B101B] via-[#131B2E] to-[#0E1626] backdrop-blur-xl",
    text: "text-[#F1F5F9]",
    accent: "text-[#7DD3FC]",
    buttonBg: "bg-white/15 backdrop-blur-md border border-white/25 text-white hover:bg-white/25"
  },
  romantic_blush: {
    bg: "bg-gradient-to-b from-[#FFF5F7] via-[#FDF0F3] to-[#FAF0F2]",
    text: "text-[#4C1D2A]",
    accent: "text-[#C05672]",
    buttonBg: "bg-[#C05672] text-white hover:bg-[#A8435E]"
  },
  romantic_lavender: {
    bg: "bg-gradient-to-br from-[#F7F3FF] via-[#F2ECFE] to-[#EAE2FA]",
    text: "text-[#2E1A47]",
    accent: "text-[#7C3AED]",
    buttonBg: "bg-[#6D28D9] text-white hover:bg-[#5B21B6]"
  },
  champagne_pearl: {
    bg: "bg-gradient-to-b from-[#FBF8F1] to-[#F3EDE0]",
    text: "text-[#2C3028]",
    accent: "text-[#6B7F5E]",
    buttonBg: "bg-[#2C3028] text-[#FBF8F1] hover:bg-[#3F453A]"
  },
};

function InviteLandingContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const guest = searchParams ? searchParams.get("g") || searchParams.get("guest") || "" : "";
  const note = searchParams ? searchParams.get("n") || searchParams.get("note") || "" : "";
  const urlTheme = searchParams ? searchParams.get("t") || searchParams.get("theme") || "" : "";
  const urlEnableAccommodations = searchParams ? searchParams.get("enableAccommodations") : null;
  const urlAccommodationsTitle = searchParams ? searchParams.get("accommodationsTitle") : null;
  const urlEnableWeather = searchParams ? searchParams.get("enableWeather") : null;
  const urlWeatherLocation = searchParams ? searchParams.get("weatherLocation") : null;
  const urlBrideLineageTitle = searchParams ? searchParams.get("brideLineageTitle") : null;
  const urlGroomLineageTitle = searchParams ? searchParams.get("groomLineageTitle") : null;
  const urlLineageFontSize = searchParams ? searchParams.get("lineageFontSize") : null;
  const urlSplitCoupleNames = searchParams ? searchParams.get("splitCoupleNames") : null;
  const urlCoupleNameFontSize = searchParams ? searchParams.get("coupleNameFontSize") : null;
  const urlHeroTagline = searchParams ? searchParams.get("heroTagline") : null;
  const urlEnableEnvelope = searchParams ? searchParams.get("envelope") : null;
  const urlEnvelopeTemplate = searchParams ? searchParams.get("envelopeTemplate") : null;
  const urlEnableLoveTouch = searchParams ? searchParams.get("enableLoveTouch") : null;
  const urlLoveTouchEmojis = searchParams ? searchParams.get("loveTouchEmojis") : null;
  const urlLoveTouchIntensity = searchParams ? searchParams.get("loveTouchIntensity") : null;
  const urlEnableChildhoodPhotos = searchParams ? searchParams.get("enableChildhoodPhotos") : null;
  const urlChildhoodTitle = searchParams ? searchParams.get("childhoodTitle") : null;
  const urlChildhoodCaption = searchParams ? searchParams.get("childhoodCaption") : null;

  const slug = (params?.slug as string) || "rahul-priya-2026";
  const [invite, setInvite] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [registryOpen, setRegistryOpen] = useState(false);

  const handleOpenRSVP = () => setRsvpOpen(true);

  useEffect(() => {
    async function fetchInvite() {
      setLoading(true);
      const cleanSlug = slug.toLowerCase();

      // DB is the source of truth — fetch from API first
      try {
        const res = await fetch(`/api/invitations?slug=${encodeURIComponent(cleanSlug)}`);
        const data = await res.json();
        if (data && data.slug) {
          setInvite(data);
          setLoading(false);
          // Track unique visitor view by IP asynchronously without incrementing on refresh
          fetch("/api/invitations/track-view", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slug: cleanSlug }),
          })
            .then((r) => r.json())
            .then((trackData) => {
              if (typeof trackData?.viewCount === "number") {
                setInvite((prev) => (prev ? { ...prev, viewCount: trackData.viewCount } : prev));
              }
            })
            .catch(() => {});
          return;
        }
      } catch (e) {}

      // Fallback to in-memory mock data if DB unreachable
      const fallback = getInvitationBySlug(cleanSlug) || getInvitationBySlug("rahul-priya-2026")!;
      setInvite(fallback);
      setLoading(false);

      // Track fallback visit
      fetch("/api/invitations/track-view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: cleanSlug }),
      })
        .then((r) => r.json())
        .then((trackData) => {
          if (typeof trackData?.viewCount === "number") {
            setInvite((prev) => (prev ? { ...prev, viewCount: trackData.viewCount } : prev));
          }
        })
        .catch(() => {});
    }
    fetchInvite();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111111] flex flex-col items-center justify-center text-center px-4">
        <Sparkles className="w-8 h-8 text-[#D4AF37] animate-spin mb-4" />
        <p className="font-serif text-[#FAF8F5] tracking-widest uppercase text-xs">Loading Celebration Details...</p>
      </div>
    );
  }

  if (!invite) {
    return (
      <div className="min-h-screen bg-[#111111] flex flex-col items-center justify-center text-center px-4">
        <h1 className="font-serif text-3xl text-white mb-2">Invitation Not Found</h1>
        <p className="text-[#A69E94] text-sm max-w-md mb-6">
          We couldn&apos;t locate the celebration details for &ldquo;{slug}&rdquo;. Please verify the URL or contact the hosts.
        </p>
        <Link href="/" className="px-6 py-2.5 bg-[#D4AF37] text-black font-medium text-xs uppercase tracking-widest rounded-full hover:bg-[#E6C280] transition-colors">
          Return to Hub
        </Link>
      </div>
    );
  }

  const effectiveEnableAccommodations = urlEnableAccommodations !== null
    ? urlEnableAccommodations === "true"
    : invite.enableAccommodations !== false;

  const effectiveAccommodationsTitle = urlAccommodationsTitle !== null
    ? urlAccommodationsTitle
    : invite.accommodationsTitle;

  const effectiveEnableWeather = urlEnableWeather !== null
    ? urlEnableWeather === "true"
    : invite.enableWeather !== false;

  const effectiveWeatherLocation = urlWeatherLocation !== null
    ? urlWeatherLocation
    : invite.weatherLocation;

  const effectiveBrideLineageTitle = urlBrideLineageTitle !== null
    ? urlBrideLineageTitle
    : invite.brideLineageTitle;

  const effectiveGroomLineageTitle = urlGroomLineageTitle !== null
    ? urlGroomLineageTitle
    : invite.groomLineageTitle;

  const effectiveLineageFontSize = urlLineageFontSize !== null && Number.isFinite(Number(urlLineageFontSize))
    ? Number(urlLineageFontSize)
    : (typeof invite.lineageFontSize === "number" ? invite.lineageFontSize : 14);

  const effectiveEnableLoveTouch = urlEnableLoveTouch !== null
    ? urlEnableLoveTouch === "true"
    : Boolean(invite.enableLoveTouch);

  const effectiveLoveTouchEmojis = urlLoveTouchEmojis !== null
    ? urlLoveTouchEmojis
    : (invite.loveTouchEmojis || "❤️,💕,✨,🌸");

  const effectiveLoveTouchIntensity = urlLoveTouchIntensity !== null
    ? urlLoveTouchIntensity
    : (invite.loveTouchIntensity || "medium");

  const effectiveSplitCoupleNames = urlSplitCoupleNames !== null
    ? urlSplitCoupleNames === "true"
    : Boolean(invite.splitCoupleNames);

  const effectiveHeroTagline = urlHeroTagline !== null
    ? urlHeroTagline
    : (invite.heroTagline || "");

  const effectiveCoupleNameFontSize =
    urlCoupleNameFontSize !== null
      ? urlCoupleNameFontSize === "" || urlCoupleNameFontSize === "auto"
        ? null
        : Number.isFinite(Number(urlCoupleNameFontSize))
        ? Number(urlCoupleNameFontSize)
        : null
      : typeof invite.coupleNameFontSize === "number"
      ? invite.coupleNameFontSize
      : null;

  const effectiveEnableChildhoodPhotos = urlEnableChildhoodPhotos !== null
    ? urlEnableChildhoodPhotos === "true"
    : Boolean(invite.enableChildhoodPhotos);

  const effectiveChildhoodTitle = urlChildhoodTitle !== null
    ? urlChildhoodTitle
    : (invite.childhoodTitle || "Before Forever Began");

  const effectiveChildhoodCaption = urlChildhoodCaption !== null
    ? urlChildhoodCaption
    : (invite.childhoodCaption || "Little did we know...");

  const parsedChildhoodPhotos = parseChildhoodPhotos(invite.childhoodPhotosJson);

  const urlFont = searchParams ? searchParams.get("fontStyle") || "" : "";
  const effectiveFontId = urlFont || invite.fontStyle || "cormorant_bickham";
  const fontPairing = getFontPairingById(effectiveFontId);

  const fontStyles = {
    "--invitation-heading-font": fontPairing.headingFont,
    "--invitation-body-font": fontPairing.bodyFont,
    "--heading-scale": fontPairing.scaleAdjustment || 1.0,
  } as React.CSSProperties;

  const rawTheme = urlTheme || invite.theme;
  const themeKey = (rawTheme as ThemeKey) in THEME_STYLES ? (rawTheme as ThemeKey) : "alabaster";
  const styles = THEME_STYLES[themeKey];

  let parsedEvents: Array<{ name: string; time: string; venue: string; desc?: string }> = [];
  try {
    const ev = JSON.parse(invite.eventsJson);
    if (Array.isArray(ev)) parsedEvents = ev;
  } catch (e) {
    parsedEvents = [];
  }

  let parsedGallery: string[] = [];
  try {
    parsedGallery = JSON.parse(invite.galleryJson);
  } catch (e) {
    parsedGallery = [];
  }

  let parsedTimeline: Array<{ date: string; title: string; desc: string }> = [];
  try {
    if (invite.timelineJson) parsedTimeline = JSON.parse(invite.timelineJson);
  } catch (e) {
    parsedTimeline = [];
  }

  let parsedFaqs: Array<{ q: string; a: string }> = [];
  try {
    if (invite.faqJson) parsedFaqs = JSON.parse(invite.faqJson);
  } catch (e) {
    parsedFaqs = [];
  }

  // Extract withRegards from structured story JSON
  const parsedStory = parseStory(invite.story);
  const withRegards = typeof parsedStory === "object"
    ? (parsedStory as StoryData).withRegards?.trim() || ""
    : "";

  const effectiveEnableEnvelope = urlEnableEnvelope !== null
    ? urlEnableEnvelope === "true"
    : Boolean((invite as any).enableEnvelope);
    
  const effectiveEnvelopeTemplate = (urlEnvelopeTemplate || (invite as any).envelopeTemplate || "classic-gold") as EnvelopeTemplate;

  return (
    <MotionConfig reducedMotion="user">
    <Envelope 
      enableEnvelope={effectiveEnableEnvelope} 
      template={effectiveEnvelopeTemplate}
      guestName={guest}
    >
      <div
        className={`invitation-container min-h-screen ${styles.bg} ${styles.text} overflow-x-hidden transition-colors duration-500`}
        style={fontStyles}
        data-heading-type={fontPairing.headingType || "serif"}
      >
      <ScrollProgressBar />
      {/* Interactive Love Touch Effects */}
      <LoveTouchEffects
        enabled={effectiveEnableLoveTouch}
        emojis={effectiveLoveTouchEmojis}
        intensity={effectiveLoveTouchIntensity}
      />

      {/* SEO Structured Data */}
      <WeddingJsonLd
        coupleNames={invite.coupleNames}
        weddingDate={invite.weddingDate}
        venueName={invite.venueName}
        venueAddress={invite.venueAddress}
        story={invite.story}
      />

      {/* Personalized Greeting Card Block */}
      {guest && (
        <div className={`w-full py-4 sm:py-6 text-center flex flex-col items-center justify-center border-b border-current/10 px-4 ${
          themeKey === "hindu_royal" ? "bg-[#FF9933]/10 text-[#FF9933]" :
          themeKey === "arabic_royal" ? "bg-[#E6C280]/15 text-[#E6C280]" :
          themeKey === "arabic_andalus" ? "bg-[#8C3B2B]/10 text-[#8C3B2B]" :
          themeKey === "arabic_desert" ? "bg-[#9E4758]/10 text-[#9E4758]" :
          themeKey === "arabic_ottoman" ? "bg-[#2EC4B6]/10 text-[#2EC4B6]" :
          themeKey === "arabic_mashrabiya" ? "bg-[#0F5132]/10 text-[#0F5132]" :
          themeKey === "christian_royal" ? "bg-[#2B3E50]/5 text-[#2B3E50]" :
          "bg-current/[0.05]"
        }`}>
          <p className="text-[10px] uppercase tracking-[0.25em] opacity-75 font-semibold">Personalized Invitation For</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-light mt-1.5">{guest}</h2>
          {note && (
            <p className="text-xs italic opacity-85 mt-2.5 max-w-md leading-relaxed">
              "{note}"
            </p>
          )}
        </div>
      )}

      {/* Sticky Navigation */}
      <Navbar
        coupleNames={invite.coupleNames}
        musicUrl={invite.musicUrl}
        enableMusicAutoplay={Boolean((invite as any).enableMusicAutoplay)}
        onOpenRSVP={handleOpenRSVP}
        accentClass={styles.accent}
        buttonClass={styles.buttonBg}
        headingType={fontPairing.headingType}
        enableAccommodations={effectiveEnableAccommodations}
      />

      {/* Main Content Sections */}
      <main>
        {/* Full-Screen Video or Cinematic Background Hero */}
        <Hero
          coupleNames={invite.coupleNames}
          splitCoupleNames={effectiveSplitCoupleNames}
          coupleNameFontSize={effectiveCoupleNameFontSize}
          heroTagline={effectiveHeroTagline}
          weddingDate={invite.weddingDate}
          weddingDateDisplay={invite.weddingDateDisplay}
          venueName={invite.venueName}
          heroBgType={invite.heroBgType || "image"}
          heroBgUrl={invite.heroBgUrl}
          onOpenRSVP={handleOpenRSVP}
          accentClass={styles.accent}
          themeKey={themeKey}
          headingType={fontPairing.headingType}
        />

        {/* Childhood Memories — Before Forever Began (immediately before Love Story) */}
        <BeforeForeverBegan
          enabled={effectiveEnableChildhoodPhotos}
          title={effectiveChildhoodTitle}
          caption={effectiveChildhoodCaption}
          photos={parsedChildhoodPhotos}
        />

        {/* Editorial Couple's Story & Timeline */}
        <Story
          story={invite.story}
          brideDetails={invite.brideDetails}
          groomDetails={invite.groomDetails}
          brideLineageTitle={effectiveBrideLineageTitle}
          groomLineageTitle={effectiveGroomLineageTitle}
          lineageFontSize={effectiveLineageFontSize}
          timeline={parsedTimeline.length > 0 ? parsedTimeline : undefined}
          accentClass={styles.accent}
        />

        {/* Itinerary Details & Accommodations Guide */}
        <EventSection
          events={parsedEvents}
          venueName={invite.venueName}
          venueAddress={invite.venueAddress}
          mapUrl={invite.mapUrl}
          onOpenRSVP={handleOpenRSVP}
          accentClass={styles.accent}
          buttonClass={styles.buttonBg}
          enableAccommodations={effectiveEnableAccommodations}
          accommodationsTitle={effectiveAccommodationsTitle}
          enableWeather={effectiveEnableWeather}
          weatherLocation={effectiveWeatherLocation}
        />

        {/* Responsive Masonry Photo Gallery with Lightbox */}
        <GallerySection images={parsedGallery} accentClass={styles.accent} />
      </main>

      {/* Royal Gift & Shagun Boutique Card */}
      {Boolean(invite.enableGiftRegistry) && (
        <section className="max-w-4xl mx-auto px-4 sm:px-8 py-6">
          <div className="bg-gradient-to-r from-[#1E1C1A] via-[#262320] to-[#1E1C1A] border border-[#D4AF37]/40 p-6 sm:p-8 rounded-sm shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 text-[#FAF8F5]">
            <div className="space-y-2 max-w-xl text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-1.5 text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">
                <Gift className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Wedding Wishlist &amp; Shagun</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-light text-white">
                The Couple&apos;s Gift Boutique
              </h3>
              <p className="text-xs sm:text-sm text-[#C4B7A6] leading-relaxed font-light">
                Your presence at our celebration is our greatest blessing. Should you wish to gift a token of affection, contribute to honeymoon adventures, or send digital Shagun, explore our curated boutique.
              </p>
            </div>
            <div className="shrink-0 w-full md:w-auto">
              <button
                onClick={() => setRegistryOpen(true)}
                className="w-full md:w-auto px-6 py-3.5 rounded-xs bg-gradient-to-r from-[#D4AF37] to-[#C59B27] hover:from-[#e3be47] hover:to-[#D4AF37] text-[#141210] text-xs uppercase tracking-widest font-bold shadow-lg transition-transform active:scale-98 flex items-center justify-center gap-2.5"
              >
                <Gift className="w-4 h-4 text-[#141210]" />
                <span>Browse Gift Shop Session</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Free Plan Advertisement Banner — hidden for PRO accounts and demo users */}
      {!invite.isProUser && (invite as any).user?.email !== "demo@vivahaluxe.com" && !["rahul-priya-2026", "rahul-anjali", "arjun-meera-2026", "david-sarah-2026"].includes(invite.slug) && (
        <AdBanner slot="landing" className="max-w-4xl mx-auto my-8 px-4" />
      )}

      {/* FAQ & Editorial Footer */}
      <FooterSection
        coupleNames={invite.coupleNames}
        splitCoupleNames={effectiveSplitCoupleNames}
        faqs={parsedFaqs.length > 0 ? parsedFaqs : undefined}
        withRegards={withRegards || undefined}
        accentClass={styles.accent}
        headingType={fontPairing.headingType}
        isProUser={Boolean(invite.isProUser)}
      />

      {/* Interactive RSVP Dialog Modal */}
      <RSVPModal
        open={rsvpOpen}
        onOpenChange={setRsvpOpen}
        coupleNames={invite.coupleNames}
        buttonClass={styles.buttonBg}
        slug={invite.slug}
        rsvpDeadline={invite.rsvpDeadline}
        razorpayKeyId={invite.razorpayKeyId}
        upiVpa={invite.upiVpa}
        upiQrCodeUrl={invite.upiQrCodeUrl}
        enableGiftRegistry={Boolean(invite.enableGiftRegistry)}
      />

      {/* Interactive Gift Registry Shop Modal */}
      <GiftRegistryModal
        open={registryOpen}
        onOpenChange={setRegistryOpen}
        coupleNames={invite.coupleNames}
        slug={invite.slug}
        razorpayKeyId={invite.razorpayKeyId}
        upiVpa={invite.upiVpa}
        upiQrCodeUrl={invite.upiQrCodeUrl}
      />
      </div>
    </Envelope>
    </MotionConfig>
  );
}

export default function DynamicCoupleLandingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#1F1D1A] text-white flex items-center justify-center font-serif">Loading Invitation Portal...</div>}>
      <InviteLandingContent />
    </Suspense>
  );
}
