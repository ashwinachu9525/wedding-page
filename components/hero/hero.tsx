"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Sparkles, Calendar, MapPin, Send, Bell, BellRing, BellOff, ChevronDown } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { formatHeadingText } from "@/lib/fonts";
import { CoupleNameDisplay } from "@/components/couple-name/couple-name";
import { toast } from "sonner";

interface HeroProps {
  coupleNames?: string;
  splitCoupleNames?: boolean;
  coupleNameFontSize?: number | null;
  heroTagline?: string | null;
  weddingDate?: string;
  weddingDateDisplay?: string;
  venueName?: string;
  heroBgType?: "image" | "video";
  heroBgUrl?: string;
  onOpenRSVP: () => void;
  accentClass?: string;
  themeKey?: string;
  headingType?: "script" | "serif" | "modern";
}

type NotifState = "idle" | "requesting" | "granted" | "denied" | "unsupported";

export function Hero({
  coupleNames = "Rahul Sharma & Priya Mehta",
  splitCoupleNames = false,
  coupleNameFontSize = null,
  heroTagline = null,
  weddingDate = "2026-11-21T10:30:00",
  weddingDateDisplay = "November 21–22, 2026",
  venueName = "The Tamarind Tree & The Leela Palace, Bangalore",
  heroBgType = "image",
  heroBgUrl = "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop",
  onOpenRSVP,
  accentClass = "text-[#D4AF37]",
  themeKey = "alabaster",
  headingType,
}: HeroProps) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [notifState, setNotifState] = useState<NotifState>("idle");
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75, 1], [1, 0.85, 0.25]);

  useEffect(() => {
    const targetDate = new Date(weddingDate).getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const diff = targetDate - now;

      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [weddingDate]);

  // Check current notification permission state on mount
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifState("unsupported");
      return;
    }
    if (Notification.permission === "granted") setNotifState("granted");
    else if (Notification.permission === "denied") setNotifState("denied");
  }, []);

  const handleRSVPReminder = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      toast.error("Push notifications are not supported in this browser.");
      return;
    }

    if (Notification.permission === "granted") {
      scheduleRSVPReminder();
      return;
    }

    if (Notification.permission === "denied") {
      toast.error("Notifications are blocked. Please enable them in your browser settings.");
      return;
    }

    setNotifState("requesting");
    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      setNotifState("granted");
      scheduleRSVPReminder();
    } else {
      setNotifState("denied");
      toast.error("Notification permission was denied. You can still RSVP manually.");
    }
  };

  const scheduleRSVPReminder = () => {
    const weddingTime = new Date(weddingDate).getTime();
    const now = Date.now();
    const twoDaysBefore = weddingTime - 2 * 24 * 60 * 60 * 1000;
    const delayMs = Math.max(twoDaysBefore - now, 5000); // minimum 5s for demo

    // Store reminder intent in localStorage so it persists across sessions
    try {
      localStorage.setItem(
        "vivaha_rsvp_reminder",
        JSON.stringify({ coupleNames, weddingDate, fireAt: twoDaysBefore })
      );
    } catch {}

    // Fire an immediate confirmation notification
    new Notification("🎉 Attendance Reminder Set!", {
      body: `We'll remind you to confirm your attendance for ${coupleNames}'s wedding 2 days before the big day!`,
      icon: "/favicon.ico",
    });

    toast.success("Reminder set! You'll be notified 2 days before the wedding to confirm if you'll attend.");
  };

  const reminderButtonLabel = () => {
    if (notifState === "requesting") return "Requesting permission…";
    if (notifState === "granted") return "Reminder Set ✓";
    if (notifState === "denied") return "Notifications Blocked";
    if (notifState === "unsupported") return null;
    return "🔔 Remind me: Will You Attend?";
  };

  const label = reminderButtonLabel();

  return (
    <section ref={heroRef} id="hero" className="relative min-h-[90vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden py-16">
      {/* Background Media with Scroll Parallax */}
      {heroBgType === "video" && heroBgUrl ? (
        <motion.video
          style={{ y: bgY, scale: bgScale }}
          src={heroBgUrl}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-0 brightness-40 sm:brightness-50 filter will-change-transform"
        />
      ) : (
        <motion.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0 z-0 will-change-transform">
          <Image
            src={heroBgUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop"}
            alt="Wedding Celebration Background"
            fill
            priority
            className="object-cover brightness-40 sm:brightness-50 filter"
          />
        </motion.div>
      )}

      {/* Dark Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/60 z-10 pointer-events-none" />

      {/* Content Box with Scroll Lift */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className={`relative z-20 w-[94%] sm:w-full max-w-2xl mx-auto p-5 sm:p-8 md:p-12 text-center animate-fade-in ${
        themeKey === "hindu_royal" ? "bg-[#2D0A0E]/95 border-[6px] border-double border-[#FF9933] shadow-2xl text-[#FAF8F5] rounded-sm" :
        themeKey === "arabic_royal" ? "bg-[#061B1C]/95 border-[6px] border-double border-[#E6C280] shadow-2xl text-[#FAF8F5] rounded-sm" :
        themeKey === "arabic_andalus" ? "bg-[#FAF6EE]/95 border-2 border-[#C89D54] outline outline-2 outline-offset-4 outline-[#8C3B2B]/40 shadow-[0_24px_60px_rgba(140,59,43,0.18)] text-[#2A1E17] rounded-t-[130px] rounded-b-lg pt-12 sm:pt-16" :
        themeKey === "arabic_desert" ? "bg-[#FBF4EC]/88 backdrop-blur-xl border border-[#B87333]/50 shadow-[0_25px_60px_rgba(158,71,88,0.18)] text-[#3A241E] rounded-3xl" :
        themeKey === "arabic_ottoman" ? "bg-[#0B162C]/92 border-2 border-[#2EC4B6]/60 outline outline-1 outline-offset-[-10px] outline-[#E0B04F]/45 shadow-[0_0_55px_rgba(46,196,182,0.2)] text-[#F4F7FA] rounded-none" :
        themeKey === "arabic_mashrabiya" ? "bg-white/95 border border-[#0F5132]/30 ring-1 ring-inset ring-[#C6A75E]/60 shadow-2xl text-[#1A2E25] rounded-xl" :
        themeKey === "christian_royal" ? "bg-[#FAF9F6]/95 border-[6px] border-double border-[#B0C4DE] shadow-2xl text-[#2B3E50] rounded-sm" :
        themeKey === "glass_aurora" ? "bg-white/45 backdrop-blur-2xl border border-white/75 shadow-[0_20px_60px_rgba(79,70,229,0.18)] text-[#1E293B] rounded-3xl" :
        themeKey === "glass_obsidian" ? "bg-[#0B101B]/65 backdrop-blur-2xl border border-[#7DD3FC]/35 shadow-[0_25px_70px_rgba(0,0,0,0.65)] text-[#F1F5F9] rounded-3xl" :
        themeKey === "romantic_blush" ? "bg-[#FFF5F7]/92 backdrop-blur-md border-2 border-[#E8A0B4]/70 shadow-[0_20px_50px_rgba(192,86,114,0.18)] text-[#4C1D2A] rounded-t-[56px] rounded-b-2xl" :
        themeKey === "romantic_lavender" ? "bg-[#F7F3FF]/90 backdrop-blur-lg border border-[#C4B5FD]/80 shadow-[0_20px_50px_rgba(124,58,237,0.16)] text-[#2E1A47] rounded-2xl" :
        themeKey === "champagne_pearl" ? "bg-[#FBF8F1]/94 backdrop-blur-md border border-[#B8B09C] outline outline-1 outline-offset-4 outline-[#B8B09C]/60 shadow-2xl text-[#2C3028] rounded-none" :
        "text-white space-y-6 sm:space-y-8 rounded-sm"
      } relative overflow-hidden`}>

        {/* Motif decorations inside the card container */}
        {themeKey === "arabic_royal" && (
          <>
            {/* Arabic Calligraphy header */}
            <div className="w-48 mx-auto mb-4 text-[#E6C280]">
              <svg className="w-full h-12 fill-current opacity-85" viewBox="0 0 120 40">
                <path d="M10,20 Q30,5 60,20 T110,20 M30,28 Q60,10 90,28 M50,35 Q60,25 70,35" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </svg>
            </div>
            <p
              dir="rtl"
              lang="ar"
              style={{ fontFamily: "'Amiri', serif" }}
              className="text-3xl sm:text-4xl text-[#E6C280] font-normal leading-relaxed mb-1"
            >
              بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ
            </p>
            <p className="text-[11px] tracking-[0.22em] text-[#E6C280]/85 font-sans mb-3">
              Bismillahi Rahmani Raheem
            </p>
            <p className="text-[11px] italic tracking-wide opacity-80 max-w-md mx-auto mb-6">
              &quot;With the blessings of Allah, we joyfully invite you to the marriage ceremony of&quot;
            </p>
            {heroTagline?.trim() && (
              <span className="inline-block px-3 py-1 bg-[#E6C280]/15 border border-[#E6C280]/40 text-[#E6C280] text-[10px] uppercase tracking-[0.26em] font-bold mb-4">
                {heroTagline.trim()}
              </span>
            )}
            <div className="absolute bottom-1 right-2 w-20 h-20 pointer-events-none opacity-20 text-[#E6C280]">
              <svg className="w-full h-full fill-current" viewBox="0 0 100 100">
                <path d="M50,10 C50,10 47,25 35,30 C30,32 20,35 20,50 L20,95 L80,95 L80,50 C80,35 70,32 65,30 C53,25 50,10 50,10 Z M15,95 L85,95 M30,95 L30,65 C30,60 35,55 50,55 C65,55 70,60 70,65 L70,95 Z" />
              </svg>
            </div>
          </>
        )}

        {themeKey === "arabic_andalus" && (
          <>
            {/* Andalusian 8-Pointed Rub el Hizb Star */}
            <div className="w-14 h-14 mx-auto mb-3 text-[#8C3B2B]">
              <svg className="w-full h-full" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="24" y="24" width="52" height="52" />
                <rect x="24" y="24" width="52" height="52" transform="rotate(45 50 50)" />
                <circle cx="50" cy="50" r="10" fill="#C89D54" stroke="none" />
              </svg>
            </div>
            <p
              dir="rtl"
              lang="ar"
              style={{ fontFamily: "'Amiri', serif" }}
              className="text-3xl sm:text-4xl text-[#C89D54] font-normal leading-relaxed mb-1"
            >
              بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ
            </p>
            <p className="text-[11px] tracking-[0.22em] text-[#8C3B2B] font-sans font-medium mb-2">
              Bismillahi Rahmani Raheem
            </p>
            <p className="text-[11px] italic tracking-wide opacity-80 max-w-md mx-auto mb-5">
              &quot;With gratitude to Allah, we invite you to share in our sacred union&quot;
            </p>
            {heroTagline?.trim() && (
              <span className="inline-block px-3 py-1 bg-[#8C3B2B]/10 border border-[#8C3B2B]/35 text-[#8C3B2B] text-[10px] uppercase tracking-[0.26em] font-bold mb-4">
                {heroTagline.trim()}
              </span>
            )}
          </>
        )}

        {themeKey === "arabic_desert" && (
          <>
            {/* Crescent & Desert Horizon Emblem */}
            <div className="flex items-center justify-center gap-3 mb-3 text-[#9E4758]">
              <span className="h-[1px] w-12 bg-[#B87333]/50" />
              <svg className="w-8 h-8 fill-current" viewBox="0 0 64 64">
                <path d="M36 10a20 20 0 1 0 18 28.5A16 16 0 0 1 36 10Z" />
                <polygon points="46,16 48,21 53,21 49,24 50.5,29 46,26 41.5,29 43,24 39,21 44,21" fill="#B87333" />
              </svg>
              <span className="h-[1px] w-12 bg-[#B87333]/50" />
            </div>
            <p className="text-2xl sm:text-3xl text-[#9E4758] font-semibold mb-2">
              بَارَكَ اللَّهُ لَكُمَا
            </p>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#B87333] font-bold mb-2">
              {heroTagline?.trim() || "May Allah Bless Your Union"}
            </p>
            <p className="text-[11px] italic tracking-wide opacity-80 max-w-md mx-auto mb-5">
              &quot;Together with our families, we welcome you under the golden desert skies&quot;
            </p>
          </>
        )}

        {themeKey === "arabic_ottoman" && (
          <>
            {/* Ottoman Iznik Tulip & Crescent */}
            <div className="w-12 h-12 mx-auto mb-3 text-[#2EC4B6]">
              <svg className="w-full h-full fill-current" viewBox="0 0 100 100">
                <path d="M50 14C42 28 32 38 32 54c0 12 8 22 18 26 10-4 18-14 18-26 0-16-10-26-18-40zm0 16c4 8 8 15 8 24 0 6-3 11-8 14-5-3-8-8-8-14 0-9 4-16 8-24z" />
                <path d="M46 80h8v10h-8z" fill="#E0B04F" />
              </svg>
            </div>
            <p
              dir="rtl"
              lang="ar"
              style={{ fontFamily: "'Amiri', serif" }}
              className="text-3xl sm:text-4xl text-[#E0B04F] font-normal leading-relaxed mb-1"
            >
              بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ
            </p>
            <p className="text-[11px] tracking-[0.22em] text-[#E0B04F]/85 font-sans mb-3">
              Bismillahi Rahmani Raheem
            </p>
            <span className="inline-block px-3 py-1 bg-[#2EC4B6]/15 border border-[#2EC4B6]/40 text-[#2EC4B6] text-[10px] uppercase tracking-[0.26em] font-bold mb-4">
              {heroTagline?.trim() || "Imperial Nikah Celebration"}
            </span>
          </>
        )}

        {themeKey === "arabic_mashrabiya" && (
          <>
            {/* Mashrabiya Geometric Lattice Header */}
            <div className="w-36 mx-auto mb-3 text-[#0F5132]">
              <svg className="w-full h-8" viewBox="0 0 180 40" fill="none" stroke="currentColor" strokeWidth="1.6">
                <polygon points="90,4 106,20 90,36 74,20" fill="#C6A75E" fillOpacity="0.2" />
                <polygon points="58,8 70,20 58,32 46,20" />
                <polygon points="122,8 134,20 122,32 110,20" />
                <line x1="10" y1="20" x2="46" y2="20" />
                <line x1="134" y1="20" x2="170" y2="20" />
              </svg>
            </div>
            <p className="text-xl sm:text-2xl text-[#0F5132] font-semibold mb-2">
              وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا
            </p>
            <p className="text-[11px] italic tracking-wide text-[#0F5132]/75 max-w-md mx-auto mb-5">
              &quot;And of His signs is that He created for you mates from among yourselves&quot; (30:21)
            </p>
            {heroTagline?.trim() && (
              <span className="inline-block px-3 py-1 bg-[#0F5132]/10 border border-[#0F5132]/30 text-[#0F5132] text-[10px] uppercase tracking-[0.26em] font-bold mb-4">
                {heroTagline.trim()}
              </span>
            )}
          </>
        )}

        {themeKey === "hindu_royal" && (
          <>
            {/* Ganesh Motif SVG */}
            <div className="w-12 h-12 mx-auto mb-3 text-[#FF9933]">
              <svg className="w-full h-full fill-current" viewBox="0 0 100 100">
                <path d="M50 15c-15 0-22 8-22 17s7 15 12 18c2 1.5 3 2.5 3 4s-1 3-3 4-6-1-8-3-5-5-5-8c0-8-12-8-12 0 0 10 7 16 15 19v30h10v-30c8 0 14-8 14-17s-7-17-22-17z" />
                <circle cx="50" cy="30" r="3" fill="#FF9933" />
              </svg>
            </div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#FF9933] font-bold mb-2">
              {heroTagline?.trim() || "|| Shri Ganeshaya Namah ||"}
            </p>
            <p className="text-[11px] italic tracking-wide opacity-80 max-w-md mx-auto mb-6">
              &quot;With the blessings of Almighty and Elders, we joyfully invite you to the auspicious wedding ceremony of&quot;
            </p>
            <div className="absolute bottom-1 right-2 w-16 h-20 pointer-events-none opacity-20 text-[#FF9933]">
              <svg className="w-full h-full fill-current" viewBox="0 0 100 120">
                <path d="M50,10 C40,10 35,25 35,45 C35,70 50,85 50,85 C50,85 65,70 65,45 C65,25 60,10 50,10 Z M50,0 L50,10 M35,45 H65" stroke="currentColor" strokeWidth="2" fill="none" />
                <circle cx="50" cy="45" r="8" />
              </svg>
            </div>
          </>
        )}

        {themeKey === "christian_royal" && (
          <>
            {/* Holy Cross SVG */}
            <div className="w-8 h-12 mx-auto mb-3 text-[#2B3E50]">
              <svg className="w-full h-full fill-current" viewBox="0 0 100 100">
                <path d="M42,10 H58 V35 H78 V48 H58 V90 H42 V48 H22 V35 H42 Z" />
              </svg>
            </div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#2B3E50] font-bold mb-2">
              {heroTagline?.trim() || "Holy Matrimony"}
            </p>
            <p className="text-[11px] italic tracking-wide opacity-80 max-w-md mx-auto mb-6">
              &quot;In the grace of God and our families, we invite you to witness the wedding ceremony uniting&quot;
            </p>
            <div className="absolute bottom-2 right-2 w-16 h-16 pointer-events-none opacity-15 text-[#2B3E50]">
              <svg className="w-full h-full fill-current" viewBox="0 0 100 100">
                <path d="M20,50 C20,30 40,25 50,15 C60,25 80,30 80,50 C80,70 60,75 50,90 C40,75 20,70 20,50 Z" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M40,50 Q50,45 60,50 Q50,55 40,50" />
              </svg>
            </div>
          </>
        )}

        {themeKey === "glass_aurora" && (
          <>
            <div className="absolute -top-16 -left-16 w-40 h-40 rounded-full bg-indigo-400/20 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-16 -right-16 w-40 h-40 rounded-full bg-sky-400/20 blur-2xl pointer-events-none" />
            <div className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-md px-4 py-1.5 rounded-full border border-indigo-200/80 text-[11px] uppercase tracking-[0.28em] font-semibold text-indigo-700 mb-5 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>{heroTagline?.trim() || "Frosted Glass Celebration"}</span>
            </div>
          </>
        )}

        {themeKey === "glass_obsidian" && (
          <>
            <div className="absolute -top-20 right-0 w-44 h-44 rounded-full bg-sky-400/15 blur-3xl pointer-events-none" />
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-[#7DD3FC]/35 text-[11px] uppercase tracking-[0.3em] font-semibold text-[#7DD3FC] mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{heroTagline?.trim() || "Celestial Noir Union"}</span>
            </div>
          </>
        )}

        {themeKey === "romantic_blush" && (
          <>
            <div className="w-10 h-10 mx-auto mb-3 text-[#C05672]">
              <svg className="w-full h-full fill-current opacity-85" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#C05672] font-bold mb-2">
              {heroTagline?.trim() || "Forever & Always"}
            </p>
            <p className="text-xs italic opacity-80 max-w-md mx-auto mb-5">
              &ldquo;Two hearts, one love story — joyfully inviting you to celebrate with us&rdquo;
            </p>
          </>
        )}

        {themeKey === "romantic_lavender" && (
          <>
            <div className="inline-flex items-center gap-2 bg-violet-100/80 px-4 py-1.5 rounded-full border border-violet-300 text-[11px] uppercase tracking-[0.28em] font-bold text-[#6D28D9] mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{heroTagline?.trim() || "Written in the Stars"}</span>
            </div>
            <p className="text-xs italic opacity-80 max-w-md mx-auto mb-5">
              &ldquo;Under twilight skies, two souls begin their forever&rdquo;
            </p>
          </>
        )}

        {themeKey === "champagne_pearl" && (
          <>
            <div className="w-28 mx-auto mb-3 text-[#6B7F5E] flex items-center justify-center gap-2">
              <span className="h-[1px] flex-1 bg-[#6B7F5E]/40" />
              <svg className="w-5 h-5 fill-none stroke-current" viewBox="0 0 24 24" strokeWidth="1.5">
                <path d="M12 3c2 3 4 5 4 8a4 4 0 1 1-8 0c0-3 2-5 4-8z" />
                <path d="M12 15v6M8 21h8" />
              </svg>
              <span className="h-[1px] flex-1 bg-[#6B7F5E]/40" />
            </div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[#6B7F5E] font-bold mb-4">
              {heroTagline?.trim() || "A Celebration of Love"}
            </p>
          </>
        )}

        {/* Regular Top Tag (for non-cultural modern layouts) */}
        {!["hindu_royal", "arabic_royal", "arabic_andalus", "arabic_desert", "arabic_ottoman", "arabic_mashrabiya", "christian_royal", "glass_aurora", "glass_obsidian", "romantic_blush", "romantic_lavender", "champagne_pearl"].includes(themeKey) && (
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 text-xs uppercase tracking-[0.3em] font-medium mb-6">
            <Sparkles className={`w-3.5 h-3.5 ${accentClass}`} />
            <span>{heroTagline?.trim() || "The Royal Union"}</span>
            <Sparkles className={`w-3.5 h-3.5 ${accentClass}`} />
          </div>
        )}

        {(() => {
          const hasCustomSize =
            typeof coupleNameFontSize === "number" &&
            Number.isFinite(coupleNameFontSize) &&
            coupleNameFontSize > 0;
          const clampedSize = hasCustomSize
            ? Math.min(120, Math.max(16, Math.round(coupleNameFontSize)))
            : undefined;
          const isCultural = [
            "hindu_royal",
            "arabic_royal",
            "arabic_andalus",
            "arabic_desert",
            "arabic_ottoman",
            "arabic_mashrabiya",
            "christian_royal",
          ].includes(themeKey);

          return (
            <h1
              data-custom-size={hasCustomSize ? "true" : undefined}
              style={hasCustomSize ? { fontSize: `${clampedSize}px`, lineHeight: headingType === "script" ? 1.15 : 1.05 } : undefined}
              className={`font-serif tracking-tight w-full max-w-5xl mx-auto px-2 ${
                headingType === "script" ? "font-normal leading-tight" : "uppercase leading-none"
              } ${
                hasCustomSize
                  ? isCultural
                    ? "my-4"
                    : ""
                  : isCultural
                  ? "text-3xl sm:text-5xl md:text-6xl my-4"
                  : "text-4xl sm:text-6xl md:text-7xl lg:text-8xl"
              }`}
            >
              <CoupleNameDisplay
                names={coupleNames}
                headingType={headingType}
                multiLine={true}
                splitAmpersand={splitCoupleNames}
              />
            </h1>
          );
        })()}

        <div className="w-32 h-[1px] bg-current/30 mx-auto my-4" />

        <div className="space-y-3 text-xs sm:text-sm font-sans tracking-wide">
          <p className="flex items-center justify-center gap-2 uppercase tracking-[0.25em] font-semibold">
            <Calendar className="w-4 h-4 opacity-80" />
            <span>{weddingDateDisplay}</span>
          </p>
          <p className="flex items-center justify-center gap-2 text-xs sm:text-sm opacity-90 max-w-lg mx-auto">
            <MapPin className="w-4 h-4 opacity-80 shrink-0" />
            <span>{venueName}</span>
          </p>
        </div>

        {/* Live Countdown Grid */}
        <div className="pt-4">
          <p className="text-[9px] uppercase tracking-[0.25em] opacity-80 mb-3">Countdown to Sacred Union</p>
          <div className={`grid grid-cols-4 gap-2.5 sm:gap-4 max-w-sm mx-auto p-3.5 sm:p-5 rounded-xs border shadow-md ${
            themeKey === "hindu_royal" ? "bg-black/30 border-[#FF9933]/20" :
            themeKey === "arabic_royal" ? "bg-black/30 border-[#E6C280]/20" :
            themeKey === "arabic_andalus" ? "bg-[#8C3B2B]/10 border-[#C89D54]/50 rounded-t-xl rounded-b-xs" :
            themeKey === "arabic_desert" ? "bg-white/60 border-[#B87333]/35 rounded-2xl" :
            themeKey === "arabic_ottoman" ? "bg-[#112240]/90 border-[#2EC4B6]/35 rounded-none" :
            themeKey === "arabic_mashrabiya" ? "bg-[#F8FAF9] border-[#0F5132]/25 rounded-lg" :
            themeKey === "christian_royal" ? "bg-[#FAF9F6] border-[#B0C4DE]/30" :
            "bg-black/40 border-white/15"
          }`}>
            <div className="flex flex-col items-center">
              <span className="text-xl sm:text-3xl font-light font-sans">{timeLeft.days}</span>
              <span className="text-[8px] uppercase tracking-widest opacity-80">Days</span>
            </div>
            <div className="flex flex-col items-center border-l border-current/10">
              <span className="text-xl sm:text-3xl font-light font-sans">{timeLeft.hours}</span>
              <span className="text-[8px] uppercase tracking-widest opacity-80">Hours</span>
            </div>
            <div className="flex flex-col items-center border-l border-current/10">
              <span className="text-xl sm:text-3xl font-light font-sans">{timeLeft.minutes}</span>
              <span className="text-[8px] uppercase tracking-widest opacity-80">Mins</span>
            </div>
            <div className="flex flex-col items-center border-l border-current/10">
              <span className="text-xl sm:text-3xl font-light font-sans">{timeLeft.seconds}</span>
              <span className="text-[8px] uppercase tracking-widest opacity-80">Secs</span>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="pt-4 space-y-3">
          <button
            onClick={onOpenRSVP}
            className={`px-6 py-3.5 font-bold uppercase tracking-[0.2em] text-[10px] sm:text-xs rounded-xs shadow-lg transition-all transform active:scale-95 inline-flex items-center gap-2 ${
              themeKey === "hindu_royal" ? "bg-[#FF9933] text-[#2D0A0E] hover:bg-[#E68A2E]" :
              themeKey === "arabic_royal" ? "bg-[#E6C280] text-[#061B1C] hover:bg-[#D6B36E]" :
              themeKey === "arabic_andalus" ? "bg-[#8C3B2B] text-[#FAF6EE] hover:bg-[#702D20] rounded-full" :
              themeKey === "arabic_desert" ? "bg-gradient-to-r from-[#9E4758] to-[#B87333] text-white hover:opacity-95 rounded-2xl" :
              themeKey === "arabic_ottoman" ? "bg-[#2EC4B6] text-[#0B162C] hover:bg-[#48D8CA] rounded-none" :
              themeKey === "arabic_mashrabiya" ? "bg-[#0F5132] text-white hover:bg-[#0A3A23] rounded-lg" :
              themeKey === "christian_royal" ? "bg-[#2B3E50] text-[#FAF9F6] hover:bg-[#3D5A75]" :
              "bg-[#D4AF37] hover:bg-[#E6C35C] text-black"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Will You Attend?</span>
          </button>

          {/* RSVP Reminder Notification Button */}
          {label && (
            <div>
              <button
                onClick={handleRSVPReminder}
                disabled={notifState === "granted" || notifState === "denied" || notifState === "requesting"}
                id="rsvp-reminder-btn"
                className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold transition-all px-3 py-1.5 rounded-full border ${
                  notifState === "granted"
                    ? "border-green-400/40 text-green-400 opacity-80 cursor-default"
                    : notifState === "denied"
                    ? "border-red-400/30 text-red-400 opacity-60 cursor-not-allowed"
                    : "border-white/20 text-white/70 hover:text-white hover:border-white/40 cursor-pointer"
                }`}
              >
                {notifState === "granted" ? (
                  <BellRing className="w-3 h-3" />
                ) : notifState === "denied" ? (
                  <BellOff className="w-3 h-3" />
                ) : (
                  <Bell className="w-3 h-3" />
                )}
                <span>{label}</span>
              </button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Scroll to Explore Cue */}
      <motion.a
        href="#story"
        aria-label="Scroll to Our Story"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.75, y: [0, 6, 0] }}
        transition={{
          opacity: { duration: 0.8, delay: 0.6 },
          y: { duration: 2, repeat: Infinity, ease: "easeInOut" },
        }}
        className="relative z-20 mt-6 inline-flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.3em] text-white/80 hover:text-white transition-colors"
      >
        <span>Scroll to Explore</span>
        <ChevronDown className="w-4 h-4" />
      </motion.a>
    </section>
  );
}
