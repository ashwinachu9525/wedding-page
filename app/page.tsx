"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Sparkles,
  Calendar,
  ShieldCheck,
  MessageCircle,
  ArrowRight,
  Layers,
  Database,
  Lock,
  Globe,
  UserPlus,
  Eye,
  Palette,
  MapPin,
  Scan,
  Type,
  Trash2,
  CheckCircle2,
  Crown,
  Star,
  Quote,
  Menu,
  X,
} from "lucide-react";

const DEMO_PRESETS = [
  {
    slug: "aarav-ananya",
    couple: "Aarav Sharma & Ananya Iyer",
    themeName: "🕉️ Hindu Royal Saffron",
    themeKey: "hindu_royal",
    themeBadgeClass: "bg-[#2D0A0E] text-[#FF9933] border-[#FF9933]",
    venue: "Umaid Bhawan Palace, Jaipur",
    date: "Dec 14–15, 2026",
    vibe: "Sacred Vedic Union • Haldi, Sangeet & Royal Seven Pheras",
  },
  {
    slug: "david-claire",
    couple: "David Thomas & Claire D'Souza",
    themeName: "🕊️ Christian Royal White",
    themeKey: "christian_royal",
    themeBadgeClass: "bg-[#FAF9F6] text-[#2B3E50] border-[#B0C4DE]",
    venue: "Se Cathedral & Taj Fort Aguada, Goa",
    date: "Nov 28, 2026",
    vibe: "Holy Matrimony • Cathedral Vows, Choir & Seaside Reception",
  },
  {
    slug: "zayd-aisha",
    couple: "Zayd Khan & Aisha Siddiqui",
    themeName: "🌙 Muslim Nikah Royal",
    themeKey: "arabic_royal",
    themeBadgeClass: "bg-[#061B1C] text-[#E6C280] border-[#E6C280]",
    venue: "Taj Falaknuma Palace, Hyderabad",
    date: "Jan 16–17, 2027",
    vibe: "Royal Arabic Sapphire • Mehendi, Sacred Nikah & Grand Walima",
  },
  {
    slug: "rahul-anjali",
    couple: "Rahul Sharma & Anjali Mehta",
    themeName: "✨ Midnight Velvet Gala",
    themeKey: "velvet",
    themeBadgeClass: "bg-[#1F1D1A] text-[#FAF8F5] border-[#D4AF37]",
    venue: "Rambagh Palace, Jaipur",
    date: "Feb 14, 2027",
    vibe: "Dark Royal Gold • Sufi Sangeet & Palace Courtyard Celebration",
  },
];

interface Testimonial {
  id?: string;
  name: string;
  venue: string;
  date: string;
  quote: string;
  rating: number;
  theme: string;
  themeColor: string;
  textColor: string;
}

export default function VivahaLuxeHomepage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [testimonialsLoading, setTestimonialsLoading] = useState(false);

  // Set mounted=true after first client paint — this makes server and client
  // render identical HTML on first pass, preventing hydration mismatches.
  useEffect(() => {
    setMounted(true);
    setTestimonialsLoading(true);
    fetch("/api/testimonials")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setTestimonials(data);
      })
      .catch(() => {})
      .finally(() => setTestimonialsLoading(false));
  }, []);

  const handleSelectPresetToEdit = (themeKey: string, themeName: string) => {
    const isAuth = sessionStorage.getItem("admin_authenticated") === "true";
    if (!isAuth) {
      sessionStorage.setItem("vivaha_pending_theme", themeKey);
      toast.error(`Please sign in first to apply the ${themeName} style to your celebration!`);
      router.push("/auth/login");
      return;
    }

    sessionStorage.setItem("vivaha_pending_theme", themeKey);
    toast.success(`Applied ${themeName} template style to your Studio!`);
    router.push("/admin");
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF8F5] text-[#22201E] font-sans flex flex-col justify-between selection:bg-emerald-900 selection:text-white">
      {/* Navigation Bar */}
      <header className="border-b border-[#E8E2D9] bg-white/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 sm:py-4 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#22201E] text-[#FAF8F5] flex items-center justify-center font-serif font-bold text-lg shrink-0">
              V
            </div>
            <div className="min-w-0">
              <span className="font-serif text-lg sm:text-2xl font-bold tracking-tight text-[#22201E] block leading-none">
                Vivaha<span className="text-emerald-800 font-light italic">Luxe</span>
              </span>
              <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.2em] sm:tracking-[0.25em] text-[#888178] block truncate">Wedding Platform Suite</span>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
            <Link
              href="/features"
              className="hidden md:block text-xs font-semibold uppercase tracking-wider text-[#55514C] hover:text-emerald-800 px-2 py-2 transition-colors"
            >
              Features
            </Link>
            <Link
              href="/pricing"
              className="hidden md:block text-xs font-semibold uppercase tracking-wider text-[#55514C] hover:text-emerald-800 px-2 py-2 transition-colors"
            >
              Pricing
            </Link>
            <Link
              href="/auth/login"
              className="text-xs font-semibold uppercase tracking-wider text-[#55514C] hover:text-[#22201E] px-2.5 py-2 transition-colors"
            >
              Sign In
            </Link>

            <Link
              href="/auth/register"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-[#22201E] text-white text-xs font-semibold uppercase tracking-widest rounded-xs hover:bg-[#3A3632] transition-colors shadow-xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register</span>
            </Link>

            <Link
              href="/support"
              aria-label="Support"
              className="flex items-center gap-1.5 px-2.5 py-2 bg-[#25D366]/15 border border-[#25D366]/40 text-[#16783B] text-[10px] sm:text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#25D366] hover:text-white transition-all min-h-[36px]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Support</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-xs text-[#22201E] hover:bg-[#E8E2D9]/60 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#E8E2D9] bg-white px-4 py-4 space-y-2 text-left shadow-lg">
            <Link
              href="/features"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xs text-xs font-semibold uppercase tracking-wider text-[#22201E] hover:bg-[#FAF8F5]"
            >
              Features
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xs text-xs font-semibold uppercase tracking-wider text-[#22201E] hover:bg-[#FAF8F5]"
            >
              Pricing
            </Link>
            <Link
              href="/support"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xs text-xs font-semibold uppercase tracking-wider text-[#16783B] hover:bg-[#FAF8F5]"
            >
              Help &amp; WhatsApp Support
            </Link>
            <div className="pt-2 border-t border-[#E8E2D9] grid grid-cols-2 gap-2">
              <Link
                href="/auth/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 border border-[#C4B7A6] text-[#22201E] text-xs font-bold uppercase tracking-wider rounded-xs"
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 bg-[#22201E] text-white text-xs font-bold uppercase tracking-wider rounded-xs"
              >
                Register
              </Link>
            </div>
          </nav>
        )}
      </header>

      {/* Hero Section */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-16 space-y-10 sm:space-y-16 text-center">
        <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6 animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-[#E8E2D9]/60 px-3.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#55514C]">
            <Globe className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>The #1 Luxury Digital Wedding Portal</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-6xl md:text-7xl tracking-tight leading-[1.1] text-[#22201E]">
            Craft Royal Digital <br className="hidden sm:inline" />
            <span className="italic font-light text-emerald-900">Invitations</span> &amp; Memories.
          </h1>

          <p className="text-sm sm:text-lg text-[#66625D] max-w-2xl mx-auto leading-relaxed font-normal">
            Create stunning digital invitation cards, extract details instantly using AI, and seamlessly broadcast to all your guests via our advanced WhatsApp Gateway integration with real-time delivery tracking.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-stretch sm:items-center gap-3 pt-2 sm:pt-4">
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#22201E] text-white hover:bg-[#3A3632] text-xs font-bold uppercase tracking-widest rounded-xs transition-all shadow-sm sm:w-auto w-full"
            >
              <UserPlus className="w-4 h-4 text-[#D4AF37]" />
              <span>Create Free Invitation</span>
            </Link>
            <Link
              href="/features"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#FAF8F5] border border-[#C4B7A6] text-[#22201E] hover:border-[#D4AF37] hover:text-emerald-900 text-xs font-bold uppercase tracking-widest rounded-xs transition-all shadow-sm group sm:w-auto w-full"
            >
              <Sparkles className="w-4 h-4 text-[#D4AF37] group-hover:scale-110 transition-transform" />
              <span>Explore All Platform Features</span>
            </Link>
          </div>
        </div>

        {/* NEW ADVANCED FEATURES SHOWCASE: AI Scanner & Custom Typography */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 text-left pt-6 border-t border-[#E8E2D9]">
          {/* Feature 1: AI Card Scanner */}
          <div className="bg-gradient-to-br from-[#1F1D1A] to-[#2B2723] text-white p-5 sm:p-10 rounded-sm shadow-xl border border-[#D4AF37]/30 flex flex-col justify-between space-y-5 sm:space-y-6 relative overflow-hidden group">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xs bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                  <Scan className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <span className="bg-[#D4AF37] text-[#1F1D1A] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  <span>Pro AI Model</span>
                </span>
              </div>
              <h3 className="font-serif text-xl sm:text-3xl font-light text-[#FAF8F5]">
                AI Wedding Card Extraction Scanner
              </h3>
              <p className="text-xs sm:text-sm text-[#C4B7A6] leading-relaxed">
                Skip manual data entry completely! Simply upload a photo of your printed wedding invitation card or flyer. Our high-precision <strong>Google Gemini Pro AI model</strong> automatically analyzes the imagery and extracts Bride &amp; Groom names, exact muhurtham dates, venue addresses, and schedule details instantly into your digital invitation studio.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#D4AF37] font-semibold pt-2 border-t border-white/10">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Right to use Pro AI models is reserved for paid users • Zero manual typing required</span>
            </div>
          </div>

          {/* Feature 2: Custom Luxury Fonts & Typography Suite */}
          <div className="bg-white p-5 sm:p-10 rounded-sm shadow-xl border border-[#E8E2D9] flex flex-col justify-between space-y-5 sm:space-y-6 group hover:border-[#D4AF37] transition-all">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xs bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800">
                  <Type className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                  Custom Typography Suite
                </span>
              </div>
              <h3 className="font-serif text-xl sm:text-3xl font-light text-[#22201E]">
                18+ Curated Royal Google Fonts
              </h3>
              <p className="text-xs sm:text-sm text-[#66625D] leading-relaxed">
                Elevate your invitation aesthetics with our tailored typography engine. Couples can seamlessly switch between world-class calligraphy, classic serif, and modern script typography styles—including <strong>Bodoni Moda, Alex Brush, Cormorant Garamond, Cinzel, Great Vibes, Playfair Display, and WindSong</strong>—ensuring every guest sees flawless royal typography.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2 border-t border-[#E8E2D9] text-xs font-serif italic text-[#55514C]">
              <span className="text-base font-bold text-[#D4AF37]">Aa</span>
              <span>&ldquo;Elegance is the only beauty that never fades.&rdquo; — Instant font switching</span>
            </div>
          </div>
        </div>

        {/* PROMINENT DATA PRIVACY & 100% ACCOUNT DELETION GUARANTEE BANNER */}
        <div className="bg-gradient-to-r from-[#112A21] via-[#16382C] to-[#112A21] text-white p-5 sm:p-12 rounded-sm shadow-2xl border border-emerald-500/30 text-left space-y-6 sm:space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 border-b border-emerald-400/20 pb-5 sm:pb-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] sm:tracking-[0.25em] text-[#4ade80] bg-emerald-950/80 px-3 sm:px-3.5 py-1.5 rounded-full border border-emerald-500/40">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Enterprise Data Sovereignty &amp; Trust Guarantee</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-4xl font-light">
                Your Privacy &amp; Data Security Come First
              </h2>
            </div>
            <div className="flex flex-wrap gap-2.5 sm:gap-3 shrink-0 w-full md:w-auto">
              <Link
                href="/privacy"
                className="flex-1 sm:flex-none justify-center bg-white/10 hover:bg-white/20 text-white border border-white/30 px-4 sm:px-5 py-2.5 rounded-xs text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2"
              >
                <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Privacy Policy</span>
              </Link>
              <Link
                href="/terms"
                className="flex-1 sm:flex-none justify-center bg-white/10 hover:bg-white/20 text-white border border-white/30 px-4 sm:px-5 py-2.5 rounded-xs text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#4ade80]" />
                <span>Terms of Service</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm">
            <div className="bg-emerald-950/60 p-5 rounded-xs border border-emerald-500/20 space-y-2">
              <div className="flex items-center gap-2 font-bold text-white text-sm uppercase tracking-wider">
                <Lock className="w-4 h-4 text-[#D4AF37]" />
                <span>1. Zero Data Selling Policy</span>
              </div>
              <p className="text-[#A3C1B4] leading-relaxed">
                We are strictly **not using any user data to sell to customers, commercial partners, or advertisers**. Your guest contact lists, couple biographies, and RSVPs remain entirely private and unmonetized.
              </p>
            </div>

            <div className="bg-emerald-950/60 p-5 rounded-xs border border-emerald-500/20 space-y-2">
              <div className="flex items-center gap-2 font-bold text-white text-sm uppercase tracking-wider">
                <Database className="w-4 h-4 text-blue-400" />
                <span>2. Safe PostgreSQL Storage</span>
              </div>
              <p className="text-[#A3C1B4] leading-relaxed">
                All celebration schedules, authentication tokens, and user credentials are safely stored inside our encrypted, enterprise-grade **PostgreSQL / CockroachDB Serverless** database with continuous SSL security.
              </p>
            </div>

            <div className="bg-emerald-950/60 p-5 rounded-xs border border-emerald-500/20 space-y-2">
              <div className="flex items-center gap-2 font-bold text-white text-sm uppercase tracking-wider">
                <Trash2 className="w-4 h-4 text-rose-400" />
                <span>3. 100% Account Deletion Right</span>
              </div>
              <p className="text-[#A3C1B4] leading-relaxed">
                You retain complete sovereignty over your data lifecycle. **Users can delete their account whenever they want**, instantly and permanently wiping every trace of their personal information and photos from our database.
              </p>
            </div>
          </div>
        </div>

        {/* 4 Interactive Demo Presets Showcase */}
        <div className="space-y-6 pt-4 border-t border-[#E8E2D9]">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.25em] text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
              <Palette className="w-3.5 h-3.5" />
              <span>Interactive Preset Template Showcase</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl">Experience 4 Distinct Royal Celebrations</h2>
            <p className="text-xs text-[#66625D] max-w-xl mx-auto">
              Select any pre-configured template below to view its live multi-section website or load its design directly into your custom configurator.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            {DEMO_PRESETS.map((demo) => (
              <div
                key={demo.slug}
                className="bg-white border-2 border-[#E8E2D9] hover:border-[#D4AF37] p-6 rounded-sm shadow-md transition-all flex flex-col justify-between space-y-6 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest border rounded-xs ${demo.themeBadgeClass}`}>
                      {demo.themeName}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">/invite/{demo.slug}</span>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-[#22201E] group-hover:text-emerald-900 transition-colors">
                    {demo.couple}
                  </h3>

                  <div className="space-y-1 text-xs text-[#66625D]">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="truncate">{demo.venue}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{demo.date}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#888178] leading-relaxed italic border-t border-[#E8E2D9] pt-2.5">
                    &ldquo;{demo.vibe}&rdquo;
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <Link
                    href={`/invite/${demo.slug}`}
                    target="_blank"
                    className="w-full bg-[#22201E] hover:bg-[#3A3632] text-white py-2.5 rounded-xs text-[11px] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 shadow-sm transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Launch Live Demo Page</span>
                  </Link>

                  <button
                    onClick={() => handleSelectPresetToEdit(demo.themeKey, demo.themeName)}
                    className="w-full bg-[#FAF8F5] hover:bg-[#E8E2D9] text-[#22201E] border border-[#C4B7A6] py-2 rounded-xs text-[10px] font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Lock className="w-3 h-3 text-[#D4AF37]" />
                    <span>Adopt Style (Login Req)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Testimonials Carousel ── */}
        <div className="space-y-8 pt-4 border-t border-[#E8E2D9]">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.25em] text-[#D4AF37] bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Couple Stories</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl">Loved by Couples Across India</h2>
            <p className="text-xs text-[#888178] max-w-md mx-auto">Real stories from couples who trusted VivahaLuxe to make their special day unforgettable.</p>
          </div>

          {/* Scrollable testimonials row */}
          <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
            {/* Stable server-rendered placeholder — same on both sides → no hydration mismatch */}
            {!mounted ? (
              <div className="flex gap-4 sm:gap-5 pb-4 overflow-x-auto">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex-none w-[82vw] max-w-[340px] sm:max-w-none sm:w-[420px] bg-white border border-[#E8E2D9] rounded-sm p-5 sm:p-8 space-y-4 shadow-md">
                    <div className="flex gap-1">{Array.from({ length: 5 }).map((_, s) => <div key={s} className="w-3.5 h-3.5 rounded-full bg-[#E8E2D9]" />)}</div>
                    <div className="space-y-2">
                      <div className="h-3 bg-[#E8E2D9] rounded w-full" />
                      <div className="h-3 bg-[#E8E2D9] rounded w-4/5" />
                      <div className="h-3 bg-[#E8E2D9] rounded w-3/5" />
                    </div>
                    <div className="flex justify-between items-end pt-4 border-t border-[#E8E2D9]">
                      <div className="space-y-1.5">
                        <div className="h-3 bg-[#E8E2D9] rounded w-32" />
                        <div className="h-2.5 bg-[#E8E2D9] rounded w-44" />
                      </div>
                      <div className="h-6 w-24 bg-[#E8E2D9] rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Client-only dynamic section — runs after hydration, safe to differ */
              <div
                className="flex gap-4 sm:gap-5 pb-4 overflow-x-auto snap-x snap-mandatory scroll-smooth"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" } as React.CSSProperties}
              >
                {/* Loading skeletons */}
                {testimonialsLoading && Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex-none w-[82vw] max-w-[340px] sm:max-w-none sm:w-[420px] snap-start bg-white border border-[#E8E2D9] rounded-sm p-5 sm:p-8 space-y-4 shadow-md animate-pulse">
                    <div className="flex gap-1">{Array.from({ length: 5 }).map((_, s) => <div key={s} className="w-3.5 h-3.5 rounded-full bg-[#E8E2D9]" />)}</div>
                    <div className="space-y-2">
                      <div className="h-3 bg-[#E8E2D9] rounded w-full" />
                      <div className="h-3 bg-[#E8E2D9] rounded w-4/5" />
                      <div className="h-3 bg-[#E8E2D9] rounded w-3/5" />
                    </div>
                    <div className="flex justify-between items-end pt-4 border-t border-[#E8E2D9]">
                      <div className="space-y-1.5">
                        <div className="h-3 bg-[#E8E2D9] rounded w-32" />
                        <div className="h-2.5 bg-[#E8E2D9] rounded w-44" />
                      </div>
                      <div className="h-6 w-24 bg-[#E8E2D9] rounded" />
                    </div>
                  </div>
                ))}

                {/* Dynamic testimonials from DB */}
                {!testimonialsLoading && testimonials.length > 0 && testimonials.map((t, i) => (
                  <div
                    key={t.id || i}
                    className="flex-none w-[82vw] max-w-[340px] sm:max-w-none sm:w-[420px] snap-start bg-white border border-[#E8E2D9] rounded-sm p-5 sm:p-8 flex flex-col justify-between space-y-5 shadow-md hover:shadow-xl hover:border-[#D4AF37] transition-all"
                  >
                    <div className="space-y-4">
                      {/* Stars */}
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: Math.max(1, Math.min(5, t.rating)) }).map((_, s) => (
                          <Star key={s} className="w-3.5 h-3.5 text-[#D4AF37] fill-current" />
                        ))}
                      </div>

                      {/* Quote */}
                      <div className="relative">
                        <Quote className="absolute -top-1 -left-1 w-6 h-6 text-[#E8E2D9] fill-current" />
                        <p className="font-serif text-sm sm:text-base text-[#22201E] leading-relaxed italic pl-5">
                          &ldquo;{t.quote}&rdquo;
                        </p>
                      </div>
                    </div>

                    {/* Couple + Theme Badge */}
                    <div className="flex items-end justify-between gap-3 pt-4 border-t border-[#E8E2D9]">
                      <div>
                        <p className="font-semibold text-sm text-[#22201E]">{t.name}</p>
                        <p className="text-xs text-[#888178] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          <span>{t.venue}</span>
                        </p>
                        {t.date && <p className="text-[10px] text-[#888178] mt-0.5 uppercase tracking-wider">{t.date}</p>}
                      </div>
                      {t.theme && (
                        <span
                          className="shrink-0 px-2.5 py-1 rounded-xs text-[10px] font-bold uppercase tracking-wide border"
                          style={{ background: t.themeColor || "#22201E", color: t.textColor || "#FAF8F5", borderColor: (t.textColor || "#FAF8F5") + "40" }}
                        >
                          {t.theme}
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {/* Empty state */}
                {!testimonialsLoading && testimonials.length === 0 && (
                  <div className="w-full text-center py-10 text-[#888178] text-sm">
                    No testimonials yet. Add them from the Super Admin panel.
                  </div>
                )}
              </div>
            )}

            {/* Fade edges */}
            <div className="pointer-events-none absolute top-0 left-0 w-12 h-full bg-gradient-to-r from-[#FAF8F5] to-transparent" />
            <div className="pointer-events-none absolute top-0 right-0 w-12 h-full bg-gradient-to-l from-[#FAF8F5] to-transparent" />
          </div>

          {testimonials.length > 0 && (
            <p className="text-center text-[10px] text-[#888178] uppercase tracking-widest">Scroll to see more stories →</p>
          )}
        </div>


        {/* Free vs Paid Pricing & Feature Comparison */}
        <section id="pricing-compare" className="space-y-8 pt-8 border-t border-[#E8E2D9]">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-[#E8E2D9]/60 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest text-[#55514C]">
              <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Simple, Transparent Plans</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#22201E]">Free vs Paid Royal Pro</h2>
            <p className="text-xs sm:text-sm text-[#66625D]">
              Start designing for free forever, or unlock the complete ad-free Royal Pro suite for a one-time ₹499 fee.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto text-left">
            {/* Free Plan */}
            <div className="bg-white border border-[#E8E2D9] rounded-sm p-6 sm:p-8 shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 bg-[#FAF8F5] border border-[#E8E2D9] text-[#55514C] rounded-xs">
                    Free Forever
                  </span>
                  <span className="font-serif text-3xl font-bold text-[#22201E]">₹0</span>
                </div>
                <div>
                  <h3 className="font-serif text-2xl font-bold text-[#22201E]">Basic Elegance</h3>
                  <p className="text-xs text-[#66625D] mt-1">Great for creating &amp; sharing a quick digital wedding invite.</p>
                </div>
                <ul className="space-y-2.5 text-xs border-t border-[#E8E2D9] pt-4">
                  <li className="flex items-center gap-2.5 text-[#55514C]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Custom <code className="text-[11px]">/invite/your-slug</code> URL &amp; QR code</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[#55514C]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Standard themes &amp; basic RSVP tracking</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[#55514C]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Includes Adsterra ads &amp; &ldquo;Powered by VivahaLuxe • Free&rdquo; badge</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-gray-400 line-through">
                    <X className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Ad-Free &amp; Watermark-Free experience</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-gray-400 line-through">
                    <X className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Custom Domain, AI Card Scanner &amp; WhatsApp Gateway</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/auth/register"
                className="block w-full text-center py-3 border-2 border-[#22201E] text-[#22201E] hover:bg-[#22201E] hover:text-white text-xs font-bold uppercase tracking-widest rounded-xs transition-colors"
              >
                Start Free
              </Link>
            </div>

            {/* Paid Plan */}
            <div className="bg-gradient-to-b from-[#112A21] to-[#1A3A2F] text-white border border-[#D4AF37]/50 rounded-sm p-6 sm:p-8 shadow-xl flex flex-col justify-between space-y-6 relative">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 bg-[#D4AF37] text-[#112A21] rounded-xs">
                    One-Time Payment
                  </span>
                  <span className="font-serif text-3xl font-bold text-[#D4AF37]">₹499</span>
                </div>
                <div>
                  <h3 className="font-serif text-2xl font-bold text-[#FAF8F5]">Royal Pro Suite</h3>
                  <p className="text-xs text-[#A3C1B4] mt-1">Pay once — unlock every luxury feature with zero ads.</p>
                </div>
                <ul className="space-y-2.5 text-xs border-t border-white/15 pt-4">
                  <li className="flex items-center gap-2.5 text-[#FAF8F5]">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>All 24+ Cultural &amp; Luxury Themes (Hindu, Christian, Arabic &amp; Glass)</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[#FAF8F5]">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span><strong>100% Ad-Free</strong> &amp; Watermark-Free invitation &amp; Studio</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[#FAF8F5]">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>Custom Domain Connection (e.g. <em>yourwedding.com</em>)</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[#FAF8F5]">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>Google Gemini Pro AI Card Scanner &amp; WhatsApp Gateway</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[#FAF8F5]">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>18+ Royal Fonts &amp; Advanced RSVP CSV Exports</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/pricing"
                className="block w-full text-center py-3 bg-[#D4AF37] hover:bg-[#E6C35C] text-[#112A21] text-xs font-bold uppercase tracking-widest rounded-xs transition-colors shadow-lg"
              >
                Upgrade to Royal Pro — ₹499
              </Link>
            </div>
          </div>
        </section>

        {/* Quick Portal Access Grid (SUPER ADMIN DETAILS COMPLETELY REMOVED) */}
        <div className="space-y-6 text-left pt-8 border-t border-[#E8E2D9]">
          <div className="text-center">
            <h2 className="font-serif text-2xl sm:text-3xl">Platform Command Gateways</h2>
            <p className="text-xs text-[#888178] uppercase tracking-widest mt-1">Instant Direct Navigation</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Couple Dashboard */}
            <div className="bg-white p-6 sm:p-8 rounded-sm border border-[#E8E2D9] shadow-2xs space-y-4 hover:border-[#22201E] transition-all flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xs bg-emerald-900 text-white flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-bold">Couple Studio Dashboard</h3>
                <p className="text-xs text-[#66625D] leading-relaxed">
                  Configure couple names, wedding dates, event schedules (Haldi, Mehendi, Muhurtham, Reception), custom map links, select from 12 themes, or run AI Card Scans.
                </p>
              </div>
              <Link href="/admin" className="text-xs uppercase tracking-widest font-bold text-emerald-800 flex items-center gap-1.5 pt-4 hover:underline">
                <span>Enter Studio Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Support & Concierge */}
            <div className="bg-white p-6 sm:p-8 rounded-sm border border-[#E8E2D9] shadow-2xs space-y-4 hover:border-[#22201E] transition-all flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xs bg-[#25D366] text-white flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-bold">Help &amp; WhatsApp Support</h3>
                <p className="text-xs text-[#66625D] leading-relaxed">
                  Dedicated assistance center with interactive FAQ, support tickets, and direct 1-click WhatsApp concierge chat connected to lead engineer **(+91 7012406453)**.
                </p>
              </div>
              <Link href="/support" className="text-xs uppercase tracking-widest font-bold text-[#16783B] flex items-center gap-1.5 pt-4 hover:underline">
                <span>Open Support Hub (+91 7012406453)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Themes Showcase Grid */}
        <div className="space-y-8 pt-6 border-t border-[#E8E2D9]">
          <div className="text-center space-y-2">
            <h2 className="font-serif text-3xl">12 Curated Indian Wedding Luxury Themes</h2>
            <p className="text-xs uppercase tracking-[0.25em] text-[#888178]">Tailored Colorways &amp; Responsive Layouts</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {[
              { name: "Alabaster Cream", bg: "bg-[#FAF8F5] text-[#22201E] border-[#C4B7A6]" },
              { name: "Midnight Velvet", bg: "bg-[#1F1D1A] text-[#FAF8F5] border-[#D4AF37]" },
              { name: "Heritage Emerald", bg: "bg-[#112A21] text-[#FAF8F5] border-[#D4AF37]" },
              { name: "Jaipur Rose", bg: "bg-[#FFF8F8] text-[#4A1D24] border-[#D48C9A]" },
              { name: "Sunset Marigold", bg: "bg-[#2A1808] text-[#FFF6ED] border-[#E8984E]" },
              { name: "Mysore Royal Silk", bg: "bg-[#0A1628] text-[#F3EAD8] border-[#C5A059]" },
              { name: "Kanchipuram Crimson", bg: "bg-[#380B10] text-[#FCEEE3] border-[#E6C280]" },
              { name: "Minimalist Ivory", bg: "bg-[#FFFFFF] text-[#1F1D1A] border-[#E0DCD5]" },
              { name: "Royal Peacock Teal", bg: "bg-[#0A2229] text-[#E8F8FA] border-[#38A3A5]" },
              { name: "Sacred Pink Lotus", bg: "bg-[#FFF0F5] text-[#5C1D34] border-[#D8829D]" },
              { name: "Mysore Sandalwood", bg: "bg-[#2A2019] text-[#F3E6DA] border-[#C19A6B]" },
              { name: "Banarasi Brocade", bg: "bg-[#201035] text-[#F8F2FF] border-[#D4AF37]" },
            ].map((t, i) => (
              <div
                key={i}
                className={`p-4 rounded-xs border text-center font-serif text-xs sm:text-sm font-semibold shadow-xs flex items-center justify-center min-h-20 ${t.bg}`}
              >
                <span>{t.name}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E8E2D9] bg-white py-8 px-4 sm:px-8 text-center text-xs text-[#888178] space-y-4">
        <p className="uppercase tracking-[0.25em]">
          &copy; {new Date().getFullYear()} <span className="font-semibold text-[#22201E]">VivahaLuxe</span> • All Rights Reserved
        </p>
        <div className="flex flex-wrap justify-center items-center gap-x-5 gap-y-3 sm:gap-6 text-xs font-semibold">
          <Link href="/features" className="py-1 hover:text-[#22201E] transition-colors">Features</Link>
          <Link href="/auth/login" className="py-1 hover:text-[#22201E] transition-colors">Sign In</Link>
          <Link href="/auth/register" className="py-1 hover:text-[#22201E] transition-colors">Register</Link>
          <Link href="/admin" className="py-1 hover:text-[#22201E] transition-colors">Studio Dashboard</Link>
          <Link href="/privacy" className="py-1 text-[#D4AF37] hover:underline transition-colors flex items-center gap-1">
            <Lock className="w-3 h-3" />
            <span>Privacy Policy</span>
          </Link>
          <Link href="/terms" className="py-1 text-emerald-800 hover:underline transition-colors flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Terms of Service</span>
          </Link>
          <Link href="/support" className="py-1 text-[#16783B] hover:underline transition-colors">WhatsApp Support (+91 7012406453)</Link>
        </div>
      </footer>
    </div>
  );
}

