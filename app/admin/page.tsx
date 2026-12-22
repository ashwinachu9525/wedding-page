"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getInvitationBySlug, getAllInvitations } from "@/lib/mock-storage";
import { PwaInstallButton } from "@/components/pwa/pwa-install-button";
import {
  Upload,
  Gift,
  Video,
  Image as ImageIcon,
  Trash2,
  Lock,
  Unlock,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  RefreshCw,
  Users,
  Layout,
  Check,
  Send,
  MessageCircle,
  Copy,
  Share2,
  ExternalLink,
  Globe,
  ShieldCheck,
  HelpCircle,
  Film,
  Calendar,
  Music,
  MapPin,
  Building2,
  LogOut,
  Printer,
  Package,
  Truck,
  Clock,
  Eye,
  CreditCard,
  Crown,
  Receipt,
  Zap,
  BookOpen,
  LayoutDashboard,
  Smartphone,
  QrCode,
  Wifi,
  WifiOff,
  Search,
  UserCheck,
  Phone,
  CloudRain,
  Thermometer,
  Link2,
  Unlink,
  UserPlus,
} from "lucide-react";
import AdBanner from "@/components/AdBanner";
import { useRazorpay } from "@/hooks/useRazorpay";
import { DeleteAccountDialog } from "@/components/ui/delete-account-dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { FontSelector } from "@/components/font-selector/font-selector";
import { type StoryData, DEFAULT_STORY_DATA, STORY_QUOTES, parseStory } from "@/components/story/story";
import { type ChildhoodPhotoItem, parseChildhoodPhotos } from "@/components/story/before-forever-began";
import { getPlayableMediaUrl } from "@/lib/utils";
import { EnvelopeTemplate } from "@/components/envelope/Envelope";
import { WeatherWidget } from "@/components/weather/weather-widget";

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

const INVITE_THEMES: { key: ThemeKey; name: string; bgClass: string; textClass: string; borderClass: string }[] = [
  { key: "alabaster", name: "Alabaster Cream", bgClass: "bg-[#FAF8F5]", textClass: "text-[#22201E]", borderClass: "border-[#C4B7A6]" },
  { key: "velvet", name: "Midnight Velvet", bgClass: "bg-[#1F1D1A]", textClass: "text-[#FAF8F5]", borderClass: "border-[#D4AF37]" },
  { key: "emerald", name: "Heritage Emerald", bgClass: "bg-[#112A21]", textClass: "text-[#FAF8F5]", borderClass: "border-[#D4AF37]" },
  { key: "rose", name: "Jaipur Rose Palace", bgClass: "bg-[#FFF8F8]", textClass: "text-[#4A1D24]", borderClass: "border-[#D48C9A]" },
  { key: "marigold", name: "Sunset Marigold", bgClass: "bg-[#2A1808]", textClass: "text-[#FFF6ED]", borderClass: "border-[#E8984E]" },
  { key: "mysore", name: "Mysore Royal Silk", bgClass: "bg-[#0A1628]", textClass: "text-[#F3EAD8]", borderClass: "border-[#C5A059]" },
  { key: "crimson", name: "Kanchipuram Crimson", bgClass: "bg-[#380B10]", textClass: "text-[#FCEEE3]", borderClass: "border-[#E6C280]" },
  { key: "ivory", name: "Minimalist Ivory", bgClass: "bg-[#FFFFFF]", textClass: "text-[#1F1D1A]", borderClass: "border-[#E0DCD5]" },
  { key: "peacock", name: "Royal Peacock Teal", bgClass: "bg-[#0A2229]", textClass: "text-[#E8F8FA]", borderClass: "border-[#38A3A5]" },
  { key: "lotus", name: "Sacred Pink Lotus", bgClass: "bg-[#FFF0F5]", textClass: "text-[#5C1D34]", borderClass: "border-[#D8829D]" },
  { key: "sandalwood", name: "Mysore Sandalwood", bgClass: "bg-[#2A2019]", textClass: "text-[#F3E6DA]", borderClass: "border-[#C19A6B]" },
  { key: "banarasi", name: "Banarasi Royal Brocade", bgClass: "bg-[#130822]", textClass: "text-[#F8F2FF]", borderClass: "border-[#D4AF37]" },
  { key: "hindu_royal", name: "🕉️ Hindu Royal Saffron", bgClass: "bg-[#2D0A0E]", textClass: "text-[#FAF8F5]", borderClass: "border-[#FF9933]" },
  { key: "arabic_royal", name: "🌙 Arabic Royal Sapphire", bgClass: "bg-[#061B1C]", textClass: "text-[#FAF8F5]", borderClass: "border-[#E6C280]" },
  { key: "arabic_andalus", name: "🕌 Andalusian Alhambra Ivory", bgClass: "bg-[#FAF6EE]", textClass: "text-[#2A1E17]", borderClass: "border-[#C89D54]" },
  { key: "arabic_desert", name: "🏜️ Arabian Desert Rose", bgClass: "bg-gradient-to-br from-[#F5E9DA] to-[#EAD5BC]", textClass: "text-[#3A241E]", borderClass: "border-[#9E4758]" },
  { key: "arabic_ottoman", name: "🏺 Ottoman Midnight & Turquoise", bgClass: "bg-[#0B162C]", textClass: "text-[#F4F7FA]", borderClass: "border-[#2EC4B6]" },
  { key: "arabic_mashrabiya", name: "✨ Pearl Mashrabiya Emerald", bgClass: "bg-[#F8FAF9]", textClass: "text-[#1A2E25]", borderClass: "border-[#0F5132]" },
  { key: "christian_royal", name: "🕊️ Christian Royal White", bgClass: "bg-[#FAF9F6]", textClass: "text-[#2B3E50]", borderClass: "border-[#B0C4DE]" },
  { key: "glass_aurora", name: "✨ Frosted Glass Aurora", bgClass: "bg-gradient-to-br from-[#F4F7FB] to-[#E6EEF8]", textClass: "text-[#1E293B]", borderClass: "border-[#93C5FD]" },
  { key: "glass_obsidian", name: "🪟 Obsidian Glass Noir", bgClass: "bg-gradient-to-br from-[#0B101B] to-[#172136]", textClass: "text-[#F1F5F9]", borderClass: "border-[#7DD3FC]" },
  { key: "romantic_blush", name: "🌹 Romantic Blush & Gold", bgClass: "bg-gradient-to-b from-[#FFF5F7] to-[#FCE8EE]", textClass: "text-[#4C1D2A]", borderClass: "border-[#E8A0B4]" },
  { key: "romantic_lavender", name: "💜 Enchanted Lavender Mist", bgClass: "bg-gradient-to-br from-[#F7F3FF] to-[#EAE2FA]", textClass: "text-[#2E1A47]", borderClass: "border-[#C4B5FD]" },
  { key: "champagne_pearl", name: "🥂 Champagne Pearl & Sage", bgClass: "bg-gradient-to-b from-[#FBF8F1] to-[#EFE7D6]", textClass: "text-[#2C3028]", borderClass: "border-[#B8B09C]" },
];

const BUILTIN_MUSIC_TRACKS = [
  { name: "🎹 Romantic Piano Serenade (Mixkit)", url: "https://assets.mixkit.co/music/preview/mixkit-romantic-wedding-piano-136.mp3" },
  { name: "🪈 Royal Shehnai & Flute Harmony", url: "https://assets.mixkit.co/music/preview/mixkit-wedding-bliss-600.mp3" },
  { name: "🎻 Sufi Acoustic Love Melody", url: "https://assets.mixkit.co/music/preview/mixkit-serenade-for-two-613.mp3" },
  { name: "🎸 Acoustic Guitar Celebration", url: "https://assets.mixkit.co/music/preview/mixkit-sun-and-his-daughter-580.mp3" },
  { name: "🪕 Classical Veena & Strings Gala", url: "https://assets.mixkit.co/music/preview/mixkit-gentle-love-serenade-499.mp3" },
  { name: "📁 Custom File: /music/royal-piano.mp3", url: "/music/royal-piano.mp3" },
  { name: "📁 Custom File: /music/shehnai-flute.mp3", url: "/music/shehnai-flute.mp3" },
  { name: "📁 Custom File: /music/sufi-melody.mp3", url: "/music/sufi-melody.mp3" },
];

const PRINT_CARD_DESIGNS = [
  {
    id: "banarasi",
    sku: "KNKC4076",
    name: "Wedding Invitations - Arch Floral Bi-Fold",
    price: 306.80,
    desc: "Elegant bi-fold arch wedding invitations with couple photo display frame and floral border.",
    previewImg: "https://printo-s3.dietpixels.net/site/2024/Invitations/1280/Wedding_1735680512.jpg",
    gallery: [
      "https://printo-s3.dietpixels.net/site/2024/Invitations/1280/Wedding_1735680512.jpg",
      "https://printo-s3.dietpixels.net/site/2024/Invitations/New/Wedding-Invitations_1735759374.jpg",
      "https://printo-s3.dietpixels.net/site/2024/Invitation/Infographics/Shape-chart_1718599323.jpg",
      "https://printo-s3.dietpixels.net/site/2024/Invitation/Infographics/All_1718608973.jpg",
    ],
    dimensions: "Available in A5, DL and A6 • 350 GSM Velvet Matte",
  },
  {
    id: "mysore",
    sku: "KNKC4088",
    name: "Luxury Gold Foil Flat Invitation Suite",
    price: 240.00,
    desc: "Premium flat cardstock with gold embossed traditional motifs and matching envelope.",
    previewImg: "https://printo-s3.dietpixels.net/site/2024/Invitations/New/Wedding-Invitations_1735759374.jpg",
    gallery: [
      "https://printo-s3.dietpixels.net/site/2024/Invitations/New/Wedding-Invitations_1735759374.jpg",
      "https://printo-s3.dietpixels.net/site/2024/Invitations/1280/Wedding_1735680512.jpg",
      "https://printo-s3.dietpixels.net/site/2024/Invitation/Infographics/Shape-chart_1718599323.jpg",
      "https://printo-s3.dietpixels.net/site/2024/Invitation/Infographics/All_1718608973.jpg",
    ],
    dimensions: "Available in A5, DL and A6 • Smooth Luxury Paper",
  },
  {
    id: "sandalwood",
    sku: "KNKC4092",
    name: "Royal Palace Archway Pocket Folio",
    price: 350.00,
    desc: "Intricate laser-cut palace archways with customized insert sheets and wax seal.",
    previewImg: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop",
      "https://printo-s3.dietpixels.net/site/2024/Invitations/1280/Wedding_1735680512.jpg",
      "https://printo-s3.dietpixels.net/site/2024/Invitation/Infographics/Shape-chart_1718599323.jpg",
      "https://printo-s3.dietpixels.net/site/2024/Invitation/Infographics/All_1718608973.jpg",
    ],
    dimensions: "7 x 10 inches • Textured Handmade Sandalwood Stock",
  },
  {
    id: "rose",
    sku: "KNKC4105",
    name: "Jaipur Rose Floral Scroll Enclosure",
    price: 280.00,
    desc: "Traditional royal farman scroll stored in an embroidered golden tube.",
    previewImg: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=1200&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=1200&auto=format&fit=crop",
      "https://printo-s3.dietpixels.net/site/2024/Invitations/New/Wedding-Invitations_1735759374.jpg",
      "https://printo-s3.dietpixels.net/site/2024/Invitation/Infographics/Shape-chart_1718599323.jpg",
      "https://printo-s3.dietpixels.net/site/2024/Invitation/Infographics/All_1718608973.jpg",
    ],
    dimensions: "6.5 x 9 inches • Pearl Metallic Stock",
  },
];

export default function AdminPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDemoUser, setIsDemoUser] = useState(false);
  const [activeTab, setActiveTab] = useState<"dashboard" | "invites" | "hero" | "photos" | "card" | "whatsapp" | "rsvps" | "registry" | "bulk-print" | "billing">("dashboard");
  const [userPlan, setUserPlan] = useState<"FREE" | "PRO">("FREE");
  const [upgradingPro, setUpgradingPro] = useState(false);
  const [proTransactions, setProTransactions] = useState<any[]>([]);
  const [userEmail, setUserEmail] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Bulk Print Studio State
  const [selectedDesign, setSelectedDesign] = useState(PRINT_CARD_DESIGNS[0]);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [orderQuantity, setOrderQuantity] = useState<number>(100);
  const [typeShape, setTypeShape] = useState("Flat");
  const [cardSize, setCardSize] = useState("A5");
  const [paperType, setPaperType] = useState("Smooth Paper");
  const [orderDeliveryAddress, setOrderDeliveryAddress] = useState("Flat 402, Royal Residency, MG Road, Bangalore - 560001");
  const [orderContactMobile, setOrderContactMobile] = useState("+91 98765 43210");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [userOrders, setUserOrders] = useState<any[]>([]);

  // Personalize & Send Invitation Card Studio State
  const [guestNameInput, setGuestNameInput] = useState("Sri Rajesh Sharma & Family");
  const [guestPhoneInput, setGuestPhoneInput] = useState("");
  const [guestEmailInput, setGuestEmailInput] = useState("rajesh@sharma.in");
  const [inviteNoteInput, setInviteNoteInput] = useState("");
  const [cardTheme, setCardTheme] = useState<ThemeKey>("velvet");
  const [sendingEmail, setSendingEmail] = useState(false);

  // Custom Invitation State
  const [customDomain, setCustomDomain] = useState("https://aswin-and-annapoorna.vercel.app");
  const [customVercelUrl, setCustomVercelUrl] = useState("");
  const [activePreset, setActivePreset] = useState("rahul-anjali");
  const [slugInput, setSlugInput] = useState("rahul-anjali");
  const [coupleNames, setCoupleNames] = useState("Rahul Sharma & Anjali Mehta");
  const [splitCoupleNames, setSplitCoupleNames] = useState<boolean>(false);
  const [coupleNameFontSize, setCoupleNameFontSize] = useState<number | null>(null);
  const [heroTagline, setHeroTagline] = useState<string>("");
  const [brideDetails, setBrideDetails] = useState("Daughter of Dr. Rajesh Mehta & Smt. Sunita Mehta");
  const [groomDetails, setGroomDetails] = useState("Son of Sri Suresh Sharma & Smt. Anita Sharma");
  const [brideLineageTitle, setBrideLineageTitle] = useState<string>("The Bride's Lineage");
  const [groomLineageTitle, setGroomLineageTitle] = useState<string>("The Groom's Lineage");
  const [lineageFontSize, setLineageFontSize] = useState<number>(14);
  const [weddingDate, setWeddingDate] = useState("2026-12-14T11:00");
  const [weddingDateDisplay, setWeddingDateDisplay] = useState("December 14–15, 2026");
  const [venueName, setVenueName] = useState("Umaid Bhawan Palace & Rambagh Palace");
  const [venueAddress, setVenueAddress] = useState("Jaipur, Rajasthan, India • Partner Hotels: Taj Rambagh & Umaid Heritage");
  const [mapUrl, setMapUrl] = useState("https://maps.google.com/?q=Rambagh+Palace+Jaipur");
  const [enableAccommodations, setEnableAccommodations] = useState<boolean>(true);
  const [accommodationsTitle, setAccommodationsTitle] = useState<string>("Accommodations & Venue Directions");
  const [enableWeather, setEnableWeather] = useState<boolean>(true);
  const [weatherLocation, setWeatherLocation] = useState<string>("");
  const [enableEnvelope, setEnableEnvelope] = useState<boolean>(false);
  const [envelopeTemplate, setEnvelopeTemplate] = useState<EnvelopeTemplate>("classic-gold");
  const [enableLoveTouch, setEnableLoveTouch] = useState<boolean>(false);
  const [loveTouchEmojis, setLoveTouchEmojis] = useState<string>("❤️,💕,✨,🌸");
  const [loveTouchIntensity, setLoveTouchIntensity] = useState<string>("medium");
  const [enableChildhoodPhotos, setEnableChildhoodPhotos] = useState<boolean>(false);
  const [childhoodTitle, setChildhoodTitle] = useState<string>("Before Forever Began");
  const [childhoodCaption, setChildhoodCaption] = useState<string>("Little did we know...");
  const [childhoodPhotos, setChildhoodPhotos] = useState<ChildhoodPhotoItem[]>([]);
  const [childhoodPhotoUrlInput, setChildhoodPhotoUrlInput] = useState<string>("");
  const [rsvpDeadline, setRsvpDeadline] = useState("");
  const [razorpayKeyId, setRazorpayKeyId] = useState("rzp_test_1DP5mmOlF5G5ag");
  const [upiVpa, setUpiVpa] = useState("rahul.priya2026@okaxis");
  const [upiQrCodeUrl, setUpiQrCodeUrl] = useState("");
  const [enableGiftRegistry, setEnableGiftRegistry] = useState<boolean>(false);
  const [story, setStory] = useState("From college best friends to soulful life partners, our journey is filled with laughter, adventures, and unconditional devotion.");
  const [storyData, setStoryData] = useState<StoryData>({ ...DEFAULT_STORY_DATA });
  const [inviteTheme, setInviteTheme] = useState<ThemeKey>("velvet");
  const [inviteFontStyle, setInviteFontStyle] = useState<string>("cormorant_bickham");
  const [previewKey, setPreviewKey] = useState(0);
  const [viewCount, setViewCount] = useState<number>(0);
  // Purchased Custom Domain & Custom URL state
  const [purchasedDomainInput, setPurchasedDomainInput] = useState("");
  const [customDomainStatus, setCustomDomainStatus] = useState<"PENDING" | "ACTIVE" | "ERROR">("PENDING");
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugStatus, setSlugStatus] = useState<{ available: boolean | null; message: string }>({ available: true, message: "" });
  const [domainSaving, setDomainSaving] = useState(false);
  const [domainVerifying, setDomainVerifying] = useState(false);
  const [showVercelEmbedCode, setShowVercelEmbedCode] = useState(false);
  const [showDomainGuide, setShowDomainGuide] = useState(false);

  // Debounced live slug availability check
  useEffect(() => {
    if (!slugInput || slugInput.trim().length < 3) {
      setSlugStatus({ available: false, message: "Custom link must be at least 3 characters." });
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSlugChecking(true);
        const res = await fetch(`/api/invitations/check-slug?slug=${encodeURIComponent(slugInput)}&currentSlug=${encodeURIComponent(activePreset || "rahul-anjali")}`);
        if (res.ok) {
          const data = await res.json();
          setSlugStatus({
            available: data.available,
            message: data.error || (data.available ? "Link is available!" : "Link is already taken"),
          });
        }
      } catch (e) {
        console.warn("Slug check failed:", e);
      } finally {
        setSlugChecking(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [slugInput, activePreset]);

  const handleSaveDomainSettings = async () => {
    try {
      setDomainSaving(true);
      const res = await fetch("/api/domain/set", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: activePreset || slugInput,
          newSlug: slugInput,
          customDomain: purchasedDomainInput,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to update custom URL & domain settings.");
        return;
      }

      if (data.slug) setSlugInput(data.slug);
      if (data.customDomain !== undefined) setPurchasedDomainInput(data.customDomain || "");
      if (data.customDomainStatus) setCustomDomainStatus(data.customDomainStatus);

      toast.success(data.message || "Custom domain & URL settings updated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Error updating domain settings.");
    } finally {
      setDomainSaving(false);
    }
  };

  const handleVerifyDns = async () => {
    try {
      setDomainVerifying(true);
      const res = await fetch("/api/domain/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slugInput,
          customDomain: purchasedDomainInput,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to verify DNS configuration.");
        return;
      }

      if (data.status) setCustomDomainStatus(data.status);
      if (data.verified) {
        toast.success(data.message);
      } else {
        toast.warning(data.message);
      }
    } catch (err: any) {
      toast.error("Error checking DNS records.");
    } finally {
      setDomainVerifying(false);
    }
  };

  const handleSelectTheme = (themeKey: ThemeKey) => {
    setInviteTheme(themeKey);
    try {
      const localSavedStr = localStorage.getItem("vivaha_saved_invitations") || "{}";
      const localSaved = JSON.parse(localSavedStr);
      const cleanSlug = slugInput.toLowerCase();
      localSaved[cleanSlug] = {
        ...localSaved[cleanSlug],
        theme: themeKey
      };
      localStorage.setItem("vivaha_saved_invitations", JSON.stringify(localSaved));
      setPreviewKey((prev) => prev + 1);
    } catch (e) {}
  };

  const handleSelectFont = (fontId: string) => {
    setInviteFontStyle(fontId);
    try {
      const localSavedStr = localStorage.getItem("vivaha_saved_invitations") || "{}";
      const localSaved = JSON.parse(localSavedStr);
      const cleanSlug = slugInput.toLowerCase();
      localSaved[cleanSlug] = {
        ...localSaved[cleanSlug],
        fontStyle: fontId
      };
      localStorage.setItem("vivaha_saved_invitations", JSON.stringify(localSaved));
      setPreviewKey((prev) => prev + 1);
    } catch (e) {}
  };

  const [timelineList, setTimelineList] = useState<any[]>([
    { date: "June 2023", title: "First Glance at Lalbagh", desc: "A chance meeting under the ancient botanical trees sparked endless coffee conversations." },
    { date: "December 2024", title: "The Nandi Hills Proposal", desc: "With the sunrise painting the clouds gold, the magical question was asked and answered with joyful tears." },
    { date: "August 2025", title: "Traditional Ring Ceremony", desc: "Blessed by our elders and families in a sacred South Indian engagement gala." },
  ]);
  const [eventsList, setEventsList] = useState<any[]>([
    { name: "Haldi & Mehendi", time: "Nov 20, 4:00 PM", venue: "Tamarind Tree Gardens", desc: "Start the celebration with music and henna." },
    { name: "Muhurtham Ceremony", time: "Nov 21, 9:30 AM", venue: "Tamarind Tree Main Hall", desc: "The sacred union under the auspicious hour." },
    { name: "Grand Reception Gala", time: "Nov 22, 7:00 PM", venue: "The Leela Palace Ballroom", desc: "An evening of laughter, dinner, and dancing." },
  ]);
  const [faqList, setFaqList] = useState<any[]>([
    { q: "What is the dress code?", a: "Traditional Indian ethnic or formal western attire. We encourage bright celebration colors!" },
    { q: "Is valet parking available?", a: "Yes, complimentary valet parking is provided at both The Tamarind Tree and The Leela Palace." },
    { q: "What accommodations are recommended?", a: "We have partnered with partner luxury boutique hotels near Bangalore South. Contact family for block discounts." },
  ]);

  // Hero Configuration State
  const [heroBgType, setHeroBgType] = useState<"image" | "video">("image");
  const [heroBgUrl, setHeroBgUrl] = useState("https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=1974&auto=format&fit=crop");
  const [musicUrl, setMusicUrl] = useState("");
  const [enableMusicAutoplay, setEnableMusicAutoplay] = useState<boolean>(false);

  const [photosList, setPhotosList] = useState<any[]>([]);
  const [photoSrcInput, setPhotoSrcInput] = useState("");
  const [photoCaptionInput, setPhotoCaptionInput] = useState("");
  const [photoCategoryInput, setPhotoCategoryInput] = useState("ceremony");

  const [rsvps, setRsvps] = useState<any[]>([]);

  const { user: sessionUser, loading: sessionLoading, logout: sessionLogout } = useSession();
  const [exitingImpersonation, setExitingImpersonation] = useState(false);

  const handleReturnToSuperAdmin = async () => {
    setExitingImpersonation(true);
    try {
      const res = await fetch("/api/super-admin/impersonate", { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        window.location.href = data.redirectTo || "/super-admin";
        return;
      }
      toast.error(data.error || "Failed to return to Super Admin");
    } catch {
      toast.error("Failed to return to Super Admin");
    } finally {
      setExitingImpersonation(false);
    }
  };

  // ── Effect 1: Auth guard — runs when session resolves ──────────────────────
  useEffect(() => {
    if (sessionLoading) return;
    if (!sessionUser) {
      router.replace("/auth/login");
      return;
    }
    setIsAuthenticated(true);
    if (!sessionUser.onboarded) {
      router.replace("/admin/onboarding");
      return;
    }

    if (typeof window !== "undefined" && window.location.origin) {
      setCustomDomain(window.location.origin);
    }

    const fetchRsvps = async (slug: string) => {
      try {
        const res = await fetch(`/api/rsvps?slug=${encodeURIComponent(slug)}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            const mapped = data.map((r: any) => ({
              id: r.id,
              name: r.guestName,
              attending: r.attending,
              guests: r.guestsCount.toString(),
              dietary: r.dietary || "None",
              allergies: r.phone || "None",
              songRequest: "N/A",
              events: r.events ? r.events.split(", ") : [],
            }));
            setRsvps(mapped);
          }
        }
      } catch (e) {
        console.warn("Failed to load real RSVPs.");
      }
    };

    const fetchInvitationDetails = async (slug: string) => {
      try {
        const res = await fetch(`/api/invitations?slug=${encodeURIComponent(slug)}`);
        if (res.ok) {
          const inv = await res.json();
          if (inv && inv.slug) {
            setCoupleNames(inv.coupleNames || "");
            setSplitCoupleNames(Boolean(inv.splitCoupleNames));
            setCoupleNameFontSize(typeof inv.coupleNameFontSize === "number" ? inv.coupleNameFontSize : null);
            setHeroTagline(inv.heroTagline || "");
            setBrideDetails(inv.brideDetails || "");
            setGroomDetails(inv.groomDetails || "");
            setBrideLineageTitle(inv.brideLineageTitle || "The Bride's Lineage");
            setGroomLineageTitle(inv.groomLineageTitle || "The Groom's Lineage");
            setLineageFontSize(typeof inv.lineageFontSize === "number" ? inv.lineageFontSize : 14);
            if (inv.weddingDate) {
              setWeddingDate(inv.weddingDate.substring(0, 16));
            }
            setWeddingDateDisplay(inv.weddingDateDisplay || "");
            setVenueName(inv.venueName || "");
            setVenueAddress(inv.venueAddress || "");
            setMapUrl(inv.mapUrl || "");
            setEnableAccommodations(inv.enableAccommodations !== false);
            setAccommodationsTitle(inv.accommodationsTitle || "Accommodations & Venue Directions");
            setEnableWeather(inv.enableWeather !== false);
            setWeatherLocation(inv.weatherLocation || "");
            setEnableEnvelope(Boolean(inv.enableEnvelope));
            setEnvelopeTemplate((inv.envelopeTemplate as EnvelopeTemplate) || "classic-gold");
            setCustomVercelUrl(inv.customVercelUrl || "");
            setEnableLoveTouch(Boolean(inv.enableLoveTouch));
            setLoveTouchEmojis(inv.loveTouchEmojis || "❤️,💕,✨,🌸");
            setLoveTouchIntensity(inv.loveTouchIntensity || "medium");
            setEnableChildhoodPhotos(Boolean(inv.enableChildhoodPhotos));
            setChildhoodTitle(inv.childhoodTitle || "Before Forever Began");
            setChildhoodCaption(inv.childhoodCaption || "Little did we know...");
            setChildhoodPhotos(parseChildhoodPhotos(inv.childhoodPhotosJson));
            setRsvpDeadline(inv.rsvpDeadline ? inv.rsvpDeadline.substring(0, 16) : "");
            setRazorpayKeyId(inv.razorpayKeyId || "rzp_test_1DP5mmOlF5G5ag");
            setUpiVpa(inv.upiVpa || "rahul.priya2026@okaxis");
            setUpiQrCodeUrl(inv.upiQrCodeUrl || "");
            setEnableGiftRegistry(Boolean(inv.enableGiftRegistry));
            setStory(inv.story || "");
            // Hydrate structured story editor
            const parsedStory = parseStory(inv.story || "");
            if (typeof parsedStory === "object") {
              // Spread DEFAULT_STORY_DATA first so new fields like withRegards default to ""
              setStoryData({ ...DEFAULT_STORY_DATA, ...(parsedStory as StoryData) });
            } else {
              // Legacy plain text — put it in the quote field
              setStoryData({ ...DEFAULT_STORY_DATA, quote: parsedStory || DEFAULT_STORY_DATA.quote });
            }            setInviteTheme(inv.theme || "velvet");
            setInviteFontStyle(inv.fontStyle || "cormorant_bickham");
            if (typeof inv.viewCount === "number") setViewCount(inv.viewCount);
            if (inv.heroBgUrl) setHeroBgUrl(inv.heroBgUrl);
            if (inv.heroBgType) setHeroBgType(inv.heroBgType);
            if (inv.musicUrl !== undefined) setMusicUrl(inv.musicUrl || "");
            if (inv.enableMusicAutoplay !== undefined) setEnableMusicAutoplay(Boolean(inv.enableMusicAutoplay));

            if (inv.timelineJson) {
              try { setTimelineList(JSON.parse(inv.timelineJson)); } catch (e) {}
            }
            if (inv.eventsJson) {
              try { setEventsList(JSON.parse(inv.eventsJson)); } catch (e) {}
            }
            if (inv.faqJson) {
              try { setFaqList(JSON.parse(inv.faqJson)); } catch (e) {}
            }
            if (inv.galleryJson) {
              try {
                const urls = JSON.parse(inv.galleryJson);
                if (Array.isArray(urls)) {
                  setPhotosList(urls.map((url: string, index: number) => ({
                    id: `${Date.now()}-${index}`,
                    src: url,
                    caption: "Gallery Photo",
                    category: "ceremony",
                  })));
                }
              } catch (e) {}
            }
          }
        }
      } catch (e) {
        console.warn("Failed to load invitation details from DB.");
      }
    };

    const fetchPaymentHistory = async (email: string) => {
      try {
        const res = await fetch(`/api/payments?email=${encodeURIComponent(email)}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setProTransactions(data);
            // Set PRO plan if any active payment or admin grant exists
            const isActivePro = data.some(
              (tx: any) =>
                tx.status === "Approved & Active" || tx.status === "Active"
            );
            if (isActivePro) setUserPlan("PRO");
          }
        }
      } catch (e) {
        console.warn("Failed to fetch payment history from DB.");
      }
    };

    // Populate state from session user
    const u = sessionUser;
    if (u.isDemo || u.email === "demo@vivahaluxe.com") {
      setIsDemoUser(true);
      setRsvps([
        { id: 1, name: "Vikram & Pooja Sharma", attending: "yes", guests: "2", dietary: "Vegetarian", allergies: "None", songRequest: "Tum Se Hi", events: ["Mehendi", "Ceremony"] },
        { id: 2, name: "Rajesh K Nair", attending: "yes", guests: "1", dietary: "No restrictions", allergies: "Shellfish", songRequest: "Kesariya", events: ["Reception"] },
      ]);
      setProTransactions([
        {
          txId: "DEMO-TXN-PRO-88421",
          razorpayOrderId: "DEMO-ORDER-77124",
          amount: 499,
          paymentMethod: "UPI (Simulated)",
          date: "02 Jul 2026",
          status: "Simulated Demo",
          isDemo: true,
        },
      ]);
    }
    if (u.email) {
      setUserEmail(u.email);
      if (!u.isDemo && u.email !== "demo@vivahaluxe.com") {
        fetchPaymentHistory(u.email);
      }
    }
    if ((u as any).coupleNames) setCoupleNames((u as any).coupleNames);
    if ((u as any).venueName) {
      setVenueName((u as any).venueName);
      setVenueAddress((u as any).venueName);
    }
    // Do NOT set weddingDate from session — it only stores the date portion,
    // which would overwrite the saved datetime. fetchInvitationDetails (called
    // below) loads the full datetime-local value directly from the DB.
    if (u.slug) {
      setSlugInput(u.slug);
      if (!u.isDemo && u.email !== "demo@vivahaluxe.com") {
        fetchRsvps(u.slug);
        fetchInvitationDetails(u.slug);
      }
    }
    if ((u as any).plan === "PRO" || (u as any).isPro) {
      setUserPlan("PRO");
    }

    const pendingTheme = sessionStorage.getItem("vivaha_pending_theme");
    if (pendingTheme) {
      setInviteTheme(pendingTheme as ThemeKey);
      sessionStorage.removeItem("vivaha_pending_theme");
      toast.success(`Applied adopted template theme style to your Studio!`);
    }

    try {
      const ordStr = localStorage.getItem("vivaha_print_orders") || "[]";
      setUserOrders(JSON.parse(ordStr));
    } catch (e) {}
  }, [sessionUser, sessionLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  // WhatsApp Studio State
  const [waStatus, setWaStatus] = useState<"LOADING" | "CONNECTED" | "QR_READY" | "DISCONNECTED">("LOADING");
  const [waQr, setWaQr] = useState<string | null>(null);
  const [waNumbers, setWaNumbers] = useState("");
  const [waMessage, setWaMessage] = useState("");
  const [waSending, setWaSending] = useState(false);
  const [waLogs, setWaLogs] = useState<any[]>([]);
  const [waLogsLoading, setWaLogsLoading] = useState(false);
  const [waLogsPage, setWaLogsPage] = useState(1);
  const [waClearingLogs, setWaClearingLogs] = useState(false);
  const [clearLogsDialogOpen, setClearLogsDialogOpen] = useState(false);
  const [waSendImage, setWaSendImage] = useState(false);
  const [waSelectedImageUrl, setWaSelectedImageUrl] = useState("");
  const [waUploading, setWaUploading] = useState(false);
  const [waContactsDialogOpen, setWaContactsDialogOpen] = useState(false);
  const [waPickerMode, setWaPickerMode] = useState<"broadcast" | "single-guest">("broadcast");
  const [waContactsLoading, setWaContactsLoading] = useState(false);
  const [waContactsList, setWaContactsList] = useState<any[]>([]);
  const [waContactsSearch, setWaContactsSearch] = useState("");
  const [waContactsTab, setWaContactsTab] = useState<"whatsapp" | "rsvps">("whatsapp");
  const [waSelectedContacts, setWaSelectedContacts] = useState<string[]>([]);

  // Couple Account Linking State
  const [partnerEmailInput, setPartnerEmailInput] = useState("");
  const [partnerLoading, setPartnerLoading] = useState(false);

  // Weather Alerts Broadcast State
  const [weatherAlertSending, setWeatherAlertSending] = useState(false);
  const [weatherRecipients, setWeatherRecipients] = useState("all");
  const [weatherChannels, setWeatherChannels] = useState<string[]>(["email", "whatsapp"]);
  const [weatherCustomNote, setWeatherCustomNote] = useState("");

  // Auto-save & restore Weather Alert broadcast preferences in browser storage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedRec = localStorage.getItem("vivaha_weather_recipients");
      if (savedRec) setWeatherRecipients(savedRec);
      const savedChan = localStorage.getItem("vivaha_weather_channels");
      if (savedChan) {
        try { setWeatherChannels(JSON.parse(savedChan)); } catch {}
      }
      const savedNote = localStorage.getItem("vivaha_weather_note");
      if (savedNote !== null) setWeatherCustomNote(savedNote);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("vivaha_weather_recipients", weatherRecipients);
      localStorage.setItem("vivaha_weather_channels", JSON.stringify(weatherChannels));
      localStorage.setItem("vivaha_weather_note", weatherCustomNote);
    }
  }, [weatherRecipients, weatherChannels, weatherCustomNote]);

  const handleLinkPartner = async () => {
    if (!partnerEmailInput.trim() || !partnerEmailInput.includes("@")) {
      toast.error("Please enter a valid partner email address.");
      return;
    }
    try {
      setPartnerLoading(true);
      const res = await fetch("/api/invitations/link-partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: slugInput, partnerEmail: partnerEmailInput.trim(), action: "link" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "Partner linked successfully!");
        setPartnerEmailInput("");
        // Reload session to update partner info
        window.location.reload();
      } else {
        toast.error(data.error || "Failed to link partner account.");
      }
    } catch (err: any) {
      toast.error("Network error while linking account.");
    } finally {
      setPartnerLoading(false);
    }
  };

  const handleUnlinkPartner = async () => {
    try {
      setPartnerLoading(true);
      const res = await fetch("/api/invitations/link-partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: slugInput, action: "unlink" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Partner account unlinked.");
        window.location.reload();
      } else {
        toast.error(data.error || "Failed to unlink partner.");
      }
    } catch (err) {
      toast.error("Network error while unlinking.");
    } finally {
      setPartnerLoading(false);
    }
  };

  const handleSendWeatherAlerts = async () => {
    if (weatherChannels.length === 0) {
      toast.error("Please select at least one delivery channel (Email or WhatsApp).");
      return;
    }
    try {
      setWeatherAlertSending(true);
      const res = await fetch("/api/weather/send-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slugInput,
          recipients: weatherRecipients,
          channels: weatherChannels,
          customNote: weatherCustomNote,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "Weather advisory broadcasted successfully!");
        setWeatherCustomNote("");
      } else {
        toast.error(data.error || "Failed to broadcast weather updates.");
      }
    } catch (err) {
      toast.error("Error while sending weather updates.");
    } finally {
      setWeatherAlertSending(false);
    }
  };

  // Normalize optional custom Vercel URL (e.g. https://shirin-shiyas.vercel.app)
  const getNormalizedVercelUrl = () => {
    const raw = customVercelUrl.trim().replace(/\/+$/, "");
    if (!raw) return "";
    return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  };

  // Auto-generate a default WhatsApp message when slugInput, customVercelUrl, or user names change
  useEffect(() => {
    if (coupleNames && slugInput) {
      const configuredUrl = getNormalizedVercelUrl();
      const targetLink = configuredUrl || `https://vivahaluxe.com/invite/${slugInput}`;
      setWaMessage(`Hello! We are thrilled to invite you to our wedding.\n\n${coupleNames}\n\nPlease view our full invitation and RSVP here:\n${targetLink}`);
    }
    if (!waSelectedImageUrl && heroBgUrl) {
      setWaSelectedImageUrl(heroBgUrl);
    }
  }, [coupleNames, slugInput, heroBgUrl, customVercelUrl]);

  const checkWaStatus = async (isBackground: boolean | any = false) => {
    const background = typeof isBackground === "boolean" ? isBackground : false;
    if (!background) setWaStatus("LOADING");
    try {
      const res = await fetch("/api/whatsapp/session");
      const data = await res.json();
      if (data.status === "CONNECTED") {
        setWaStatus("CONNECTED");
        fetchWaLogs();
      } else if (data.status === "QR_READY") {
        setWaStatus("QR_READY");
        setWaQr(data.qr);
      } else if (data.status === "LOADING") {
        setWaStatus("LOADING");
      } else {
        setWaStatus("DISCONNECTED");
      }
    } catch (e) {
      if (!isBackground) setWaStatus("DISCONNECTED");
    }
  };

  const fetchWaLogs = async () => {
    setWaLogsLoading(true);
    try {
      const res = await fetch("/api/whatsapp/logs");
      const data = await res.json();
      if (data.logs) {
        setWaLogs(data.logs);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setWaLogsLoading(false);
    }
  };

  const handleClearWaLogs = () => {
    setClearLogsDialogOpen(true);
  };

  const handleClearWaLogsConfirmed = async () => {
    setWaClearingLogs(true);
    try {
      const res = await fetch("/api/whatsapp/logs", { method: "DELETE" });
      if (res.ok) {
        setWaLogs([]);
        setWaLogsPage(1);
        toast.success("All broadcast logs cleared successfully");
        setClearLogsDialogOpen(false);
      } else {
        toast.error("Failed to clear logs");
      }
    } catch (e) {
      toast.error("An error occurred while clearing logs");
    } finally {
      setWaClearingLogs(false);
    }
  };

  const fetchWaContacts = async () => {
    setWaContactsLoading(true);
    try {
      const res = await fetch("/api/whatsapp/contacts");
      const data = await res.json();
      if (data.contacts && Array.isArray(data.contacts)) {
        const seen = new Set();
        const unique = data.contacts.filter((c: any) => {
          const k = c.id || c.number || Math.random().toString();
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
        setWaContactsList(unique);
      }
      if (data.warning && (!data.contacts || data.contacts.length === 0)) {
        toast.error(data.warning);
      }
    } catch (e) {
      console.error(e);
      toast.error("Could not fetch live WhatsApp contacts");
    } finally {
      setWaContactsLoading(false);
    }
  };

  const handlePickSingleWaContact = (name: string, phoneDigits: string) => {
    if (!phoneDigits) return;
    setGuestPhoneInput(`+${phoneDigits}`);
    if (name && name !== "Unnamed Contact" && name !== "Unnamed Guest") {
      setGuestNameInput(name);
    }
    setWaContactsSearch("");
    setWaContactsDialogOpen(false);
    toast.success(`Selected ${name} (+${phoneDigits})`);
  };

  const toggleSelectContact = (phoneOrId: string) => {
    // Clean to just digits plus maybe leading plus or country code
    const cleaned = phoneOrId.replace(/[^0-9]/g, "");
    if (!cleaned) return;
    setWaSelectedContacts((prev) =>
      prev.includes(cleaned) ? prev.filter((p) => p !== cleaned) : [...prev, cleaned]
    );
  };

  const handleAddSelectedContactsToBroadcast = () => {
    if (waSelectedContacts.length === 0) return;
    const existing = waNumbers
      .split(",")
      .map((n) => n.trim())
      .filter(Boolean);
    const combined = Array.from(new Set([...existing, ...waSelectedContacts]));
    setWaNumbers(combined.join(", "));
    setWaSelectedContacts([]);
    setWaContactsDialogOpen(false);
    toast.success(`Added ${waSelectedContacts.length} numbers to Guest Phone Numbers list!`);
  };


  useEffect(() => {
    if (activeTab === "whatsapp") {
      checkWaStatus();
      const interval = setInterval(() => {
        checkWaStatus(true);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [activeTab]);

  const handleWaDisconnect = async () => {
    setWaStatus("LOADING");
    try {
      await fetch("/api/whatsapp/session", { method: "DELETE" });
      await checkWaStatus();
    } catch (e) {
      toast.error("Failed to disconnect WhatsApp");
    }
  };

  const handleWaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // Clear input so user can re-select or pick a new file anytime
    if (!file) return;
    setWaUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "whatsapp-invites");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const rawText = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        data = { error: res.status === 413 ? "File is too large for upload (max 4.5MB per request)." : rawText || "Upload failed" };
      }
      if (res.ok && data.url) {
        const absoluteUrl = data.url.startsWith("/") ? `${window.location.origin}${data.url}` : data.url;
        setWaSelectedImageUrl(absoluteUrl);
        toast.success(data.isS3 ? "Photo uploaded to S3 successfully!" : "Photo uploaded and ready for broadcast!");
      } else {
        toast.error(data.error || "Upload failed");
      }
    } catch (err) {
      toast.error("Failed to upload photo to S3");
    } finally {
      setWaUploading(false);
    }
  };

  const handleWaSend = async () => {
    if (!waNumbers.trim()) return toast.error("Please enter at least one phone number");
    if (!waMessage.trim()) return toast.error("Please enter a message");

    const numbersList = waNumbers.split(",").map(n => n.trim()).filter(Boolean);
    
    setWaSending(true);
    try {
      const res = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          numbers: numbersList, 
          message: waMessage,
          imageUrl: waSendImage && waSelectedImageUrl.trim() ? waSelectedImageUrl.trim() : undefined
        })
      });
      const data = await res.json();
      
      if (data.success && data.sent > 0) {
        toast.success(`Successfully sent ${data.sent} of ${data.total} messages!`);
        if (data.sent === data.total) {
          setWaNumbers(""); // clear input only if all sent
        }
        fetchWaLogs(); // refresh logs
      } else if (data.success && data.sent === 0) {
        const firstError = data.results?.[0]?.error || "Session not active or phone number invalid.";
        if (firstError.includes("not active") || firstError.includes("Start the session") || firstError.includes("STOPPED")) {
          toast.error("Your WhatsApp session is currently initializing. Please wait 5 seconds and click 'Send Broadcast' again.");
        } else {
          toast.error(`Broadcast failed: ${firstError}`);
        }
        fetchWaLogs();
      } else {
        toast.error(data.error || "Failed to send messages");
        fetchWaLogs();
      }
    } catch (e) {
      toast.error("An error occurred while sending");
    }
    setWaSending(false);
  };

  // ── Effect 2: Load local-storage transactions once userEmail is known ────────
  useEffect(() => {
    if (!userEmail) return;
    try {
      const txStr = localStorage.getItem("vivaha_pro_transactions") || "[]";
      const parsed = JSON.parse(txStr);
      if (Array.isArray(parsed)) {
        setProTransactions(parsed.filter((tx: any) => tx.userEmail === userEmail));
      }
    } catch (e) {}
  }, [userEmail]);

  // ── Razorpay: called by useRazorpay hook after successful payment + verification ──
  const onRazorpaySuccess = (paymentRecord: any) => {
    const activeEmail = paymentRecord.userEmail || userEmail;
    const newTx = {
      txId: paymentRecord.razorpayPaymentId || paymentRecord.txId,
      razorpayOrderId: paymentRecord.razorpayOrderId,
      razorpayPaymentId: paymentRecord.razorpayPaymentId,
      coupleNames: paymentRecord.coupleNames || coupleNames,
      userEmail: activeEmail,
      amount: paymentRecord.amount || 499,
      paymentMethod: paymentRecord.paymentMethod || "Razorpay",
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      status: "Approved & Active",
    };

    try {
      const txStr = localStorage.getItem("vivaha_pro_transactions") || "[]";
      const txList = JSON.parse(txStr);
      const updatedList = [newTx, ...txList];
      localStorage.setItem("vivaha_pro_transactions", JSON.stringify(updatedList));
      setProTransactions(updatedList.filter((tx: any) => tx.userEmail === activeEmail));
    } catch (err) {}

    // Auto-activate Pro since payment is verified by Razorpay
    setUserPlan("PRO");
    // Session cookie is automatically refreshed on next /api/auth/session call

    // Refresh payment list from database
    if (activeEmail) {
      fetch(`/api/payments?email=${encodeURIComponent(activeEmail)}`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setProTransactions(data);
          }
        })
        .catch(() => {});
    }

    toast.success("💎 Pro Account Activated!", {
      description: "Your Razorpay payment was verified. All ads removed instantly. Reference: " + (paymentRecord.razorpayPaymentId || paymentRecord.txId),
    });
  };

  const { initiatePayment } = useRazorpay({
    coupleNames,
    userEmail,
    onSuccess: onRazorpaySuccess,
    onFailure: () => setUpgradingPro(false),
  });

  const handleRazorpayCheckout = async () => {
    if (proTransactions.some((t) => t.status === "Pending Approval")) {
      toast.warning("You already have a pending Pro request. Please wait for Super Admin review.");
      return;
    }
    setUpgradingPro(true);
    await initiatePayment();
    setUpgradingPro(false);
  };

  const handlePlaceBulkPrintOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (orderQuantity < 100) {
      toast.error("Minimum bulk print order quantity is 100 cards.");
      return;
    }
    setPlacingOrder(true);
    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const totalAmount = orderQuantity * selectedDesign.price;

    const orderEmail = sessionUser?.email || "ashwinachu9525@gmail.com";
    let userEmail = orderEmail;

    const newOrder = {
      id: orderId,
      slug: slugInput,
      coupleNames,
      userEmail,
      design: selectedDesign.name,
      typeShape,
      cardSize,
      paperType,
      quantity: orderQuantity,
      unitPrice: selectedDesign.price,
      totalAmount,
      deliveryAddress: orderDeliveryAddress,
      contactMobile: orderContactMobile,
      status: "In Review",
      orderedAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    };

    try {
      const ordStr = localStorage.getItem("vivaha_print_orders") || "[]";
      let allOrders: any[] = [];
      try {
        allOrders = JSON.parse(ordStr);
      } catch (e) {}
      const updatedOrders = [newOrder, ...allOrders];
      localStorage.setItem("vivaha_print_orders", JSON.stringify(updatedOrders));
      setUserOrders(updatedOrders);

      await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOrder),
      });

      toast.success("✨ Bulk Print Order Placed Successfully!", {
        description: `Order ID ${orderId}. Alert dispatched to Admin Team (ashwinachu9525@gmail.com).`,
      });
    } catch (err) {
      toast.success("✨ Bulk Print Order Placed!", {
        description: `Order ID ${orderId} saved locally. Our production team has been alerted.`,
      });
    } finally {
      setPlacingOrder(false);
    }
  };

  // Load selected celebration preset
  const handleSelectPreset = (slug: string) => {
    setActivePreset(slug);
    const inv = getInvitationBySlug(slug);
    if (inv) {
      setSlugInput(inv.slug);
      setCoupleNames(inv.coupleNames);
      setSplitCoupleNames(Boolean(inv.splitCoupleNames));
      setCoupleNameFontSize(typeof inv.coupleNameFontSize === "number" ? inv.coupleNameFontSize : null);
      setHeroTagline(inv.heroTagline || "");
      setBrideDetails(inv.brideDetails || "Daughter of Bride Family");
      setGroomDetails(inv.groomDetails || "Son of Groom Family");
      setBrideLineageTitle(inv.brideLineageTitle || "The Bride's Lineage");
      setGroomLineageTitle(inv.groomLineageTitle || "The Groom's Lineage");
      setLineageFontSize(typeof inv.lineageFontSize === "number" ? inv.lineageFontSize : 14);
      setWeddingDate(inv.weddingDate ? inv.weddingDate.substring(0, 16) : "2026-12-14T11:00");
      setWeddingDateDisplay(inv.weddingDateDisplay);
      setVenueName(inv.venueName);
      setVenueAddress(inv.venueAddress || "India");
      setMapUrl(inv.mapUrl || "https://maps.google.com");
      setEnableAccommodations(inv.enableAccommodations !== false);
      setAccommodationsTitle(inv.accommodationsTitle || "Accommodations & Venue Directions");
      setEnableWeather(inv.enableWeather !== false);
      setWeatherLocation(inv.weatherLocation || "");
      setEnableEnvelope(Boolean(inv.enableEnvelope));
      setEnvelopeTemplate((inv.envelopeTemplate as EnvelopeTemplate) || "classic-gold");
      setEnableLoveTouch(Boolean(inv.enableLoveTouch));
      setLoveTouchEmojis(inv.loveTouchEmojis || "❤️,💕,✨,🌸");
      setLoveTouchIntensity(inv.loveTouchIntensity || "medium");
      setEnableChildhoodPhotos(Boolean(inv.enableChildhoodPhotos));
      setChildhoodTitle(inv.childhoodTitle || "Before Forever Began");
      setChildhoodCaption(inv.childhoodCaption || "Little did we know...");
      setChildhoodPhotos(parseChildhoodPhotos(inv.childhoodPhotosJson));
      setStory(inv.story);
      // Hydrate structured story editor from preset
      const parsedPresetStory = parseStory(inv.story);
      if (typeof parsedPresetStory === "object") {
        setStoryData({ ...DEFAULT_STORY_DATA, ...(parsedPresetStory as StoryData) });
      } else {
        setStoryData({ ...DEFAULT_STORY_DATA, quote: parsedPresetStory || DEFAULT_STORY_DATA.quote });
      }
      setInviteTheme((inv.theme as ThemeKey) || "velvet");
      if (inv.heroBgUrl) setHeroBgUrl(inv.heroBgUrl);
      if (inv.heroBgType) setHeroBgType(inv.heroBgType);
      if (inv.musicUrl) setMusicUrl(inv.musicUrl);
      if (inv.enableMusicAutoplay !== undefined) setEnableMusicAutoplay(Boolean(inv.enableMusicAutoplay));
      toast.success(`Loaded settings for /invite/${inv.slug}`);
    }
  };

  const handleLogout = async () => {
    await sessionLogout();
    toast.success("Logged out successfully.");
  };

  const parseUploadResponse = async (res: Response) => {
    const rawText = await res.text();
    let data: any = {};
    try {
      data = JSON.parse(rawText);
    } catch {
      if (res.status === 413 || rawText.includes("Request Entity Too Large")) {
        throw new Error("File is too large for server upload. Please try a smaller file.");
      }
      throw new Error(rawText || `Upload failed (${res.status})`);
    }
    if (!res.ok) {
      throw new Error(data.error || `Failed to upload file (${res.status})`);
    }
    return data;
  };

  const uploadFileToStorage = async (file: File, folder: string): Promise<string> => {
    const CHUNK_SIZE = 3 * 1024 * 1024; // 3MB chunks stay safely under 4.5MB serverless limits

    if (file.size <= CHUNK_SIZE) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await parseUploadResponse(res);
      return data.url;
    }

    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    const uploadId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
      const start = chunkIndex * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, file.size);
      const chunk = file.slice(start, end);

      const formData = new FormData();
      formData.append("file", chunk, file.name);
      formData.append("folder", folder);
      formData.append("uploadId", uploadId);
      formData.append("chunkIndex", String(chunkIndex));
      formData.append("totalChunks", String(totalChunks));
      formData.append("fileName", file.name);
      formData.append("fileType", file.type || "application/octet-stream");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await parseUploadResponse(res);
      if (chunkIndex === totalChunks - 1 && data.url) {
        return data.url;
      }
    }

    throw new Error("Chunked upload completed without returning a file URL");
  };

  const deleteFileFromStorage = async (url: string, folder: string) => {
    try {
      await fetch(`/api/upload?url=${encodeURIComponent(url)}&folder=${encodeURIComponent(folder)}`, {
        method: "DELETE",
      });
    } catch (e) {
      console.warn("Delete request failed:", e);
    }
  };

  // Device File Uploader handler for Hero Media
  const handleHeroFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      toast.error("File is larger than 15MB. Please choose a smaller file.");
      return;
    }

    toast.loading(`Uploading ${file.name}...`);
    try {
      if (heroBgUrl && (heroBgUrl.startsWith("/uploads/") || heroBgUrl.includes("amazonaws.com"))) {
        await deleteFileFromStorage(heroBgUrl, "hero");
      }

      const fileUrl = await uploadFileToStorage(file, "hero");
      setHeroBgUrl(fileUrl);
      if (file.type.startsWith("video/")) {
        setHeroBgType("video");
      } else {
        setHeroBgType("image");
      }
      toast.dismiss();
      toast.success(`Successfully uploaded ${file.name}!`);
    } catch (err: any) {
      toast.dismiss();
      toast.error(err.message || "Failed to upload hero asset.");
    }
  };

  // Device File Uploader handler for Background Audio Track
  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      toast.error("Audio track is larger than 15MB. Please upload a smaller track.");
      return;
    }

    toast.loading(`Uploading background music "${file.name}"...`);
    try {
      if (musicUrl && (musicUrl.startsWith("/uploads/") || musicUrl.includes("amazonaws.com"))) {
        await deleteFileFromStorage(musicUrl, "music");
      }

      const fileUrl = await uploadFileToStorage(file, "music");
      setMusicUrl(fileUrl);
      toast.dismiss();
      toast.success(`Uploaded background music track!`);
    } catch (err: any) {
      toast.dismiss();
      toast.error(err.message || "Failed to upload background audio.");
    }
  };

  // Device File Uploader handler for Gallery Photos
  const handleGalleryFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image is larger than 10MB. Please upload a smaller photo.");
      return;
    }

    toast.loading(`Uploading photo to gallery...`);
    try {
      const fileUrl = await uploadFileToStorage(file, "gallery");
      const newPhoto = {
        id: Date.now().toString(),
        src: fileUrl,
        caption: file.name.split(".")[0] || "Device Upload",
        category: photoCategoryInput,
      };
      const updated = [newPhoto, ...photosList];
      setPhotosList(updated);

      // Persist to DB immediately
      try {
        await fetch("/api/invitations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: slugInput,
            email: userEmail,
            galleryJson: JSON.stringify(updated.map((p) => p.src)),
          }),
        });
      } catch {}

      toast.dismiss();
      toast.success(`Uploaded ${file.name} to Masonry Gallery!`);
    } catch (err: any) {
      toast.dismiss();
      toast.error(err.message || "Failed to upload gallery photo.");
    }
  };

  const handleDeletePhoto = async (id: string, src: string) => {
    if (src.startsWith("/uploads/") || src.includes("amazonaws.com") || src.includes("r2.cloudflarestorage") || src.includes("r2.dev")) {
      await deleteFileFromStorage(src, "gallery");
    }
    const updated = photosList.filter((photo) => photo.id !== id);
    setPhotosList(updated);

    // Persist deletion immediately to DB
    try {
      await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slugInput,
          email: userEmail,
          galleryJson: JSON.stringify(updated.map((p) => p.src)),
        }),
      });
      toast.success("Photo removed and gallery saved.");
    } catch {
      toast.success("Photo removed from gallery!");
    }
  };

  const persistChildhoodPhotos = async (updated: ChildhoodPhotoItem[]) => {
    try {
      await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slugInput,
          email: userEmail,
          enableChildhoodPhotos,
          childhoodTitle,
          childhoodCaption,
          childhoodPhotosJson: JSON.stringify(updated),
        }),
      });
      setPreviewKey((k) => k + 1);
    } catch {}
  };

  const handleChildhoodPhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const oversized = files.find((f) => f.size > 10 * 1024 * 1024);
    if (oversized) {
      toast.error(`"${oversized.name}" is larger than 10MB. Please choose smaller photos.`);
      return;
    }

    toast.loading(`Uploading ${files.length} childhood photo${files.length > 1 ? "s" : ""}...`);
    try {
      const uploadedItems: ChildhoodPhotoItem[] = [];
      for (const file of files) {
        const fileUrl = await uploadFileToStorage(file, "childhood");
        uploadedItems.push({ url: fileUrl, caption: "" });
      }
      const updated = [...childhoodPhotos, ...uploadedItems];
      setChildhoodPhotos(updated);
      await persistChildhoodPhotos(updated);
      toast.dismiss();
      toast.success(`Added ${uploadedItems.length} childhood photo${uploadedItems.length > 1 ? "s" : ""}!`);
    } catch (err: any) {
      toast.dismiss();
      toast.error(err.message || "Failed to upload childhood photo(s).");
    } finally {
      e.target.value = "";
    }
  };

  const handleAddChildhoodPhotoUrl = async () => {
    const trimmed = childhoodPhotoUrlInput.trim();
    if (!trimmed) return;
    const updated = [...childhoodPhotos, { url: trimmed, caption: "" }];
    setChildhoodPhotos(updated);
    setChildhoodPhotoUrlInput("");
    await persistChildhoodPhotos(updated);
    toast.success("Childhood photo URL added!");
  };

  const handleUpdateChildhoodCaption = (idx: number, newCaption: string) => {
    const updated = childhoodPhotos.map((item, i) =>
      i === idx ? { ...item, caption: newCaption } : item
    );
    setChildhoodPhotos(updated);
  };

  const handleDeleteChildhoodPhoto = async (idx: number, url: string) => {
    if (url.startsWith("/uploads/") || url.includes("amazonaws.com") || url.includes("r2.cloudflarestorage") || url.includes("r2.dev")) {
      await deleteFileFromStorage(url, "childhood");
    }
    const updated = childhoodPhotos.filter((_, i) => i !== idx);
    setChildhoodPhotos(updated);
    await persistChildhoodPhotos(updated);
    toast.success("Childhood photo removed.");
  };

  const handleAiExtractDetails = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (userPlan !== "PRO") {
      toast.error("This premium feature is restricted to PRO users. Please upgrade your account to enable AI Card Extraction.");
      return;
    }

    const checkKey = `vivaha_ai_extracted_${slugInput}`;
    if (localStorage.getItem(checkKey) === "true") {
      toast.error("One-time limit reached: You have already used your AI extraction helper for this invitation.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image file is too large. Please upload an image under 10MB.");
      return;
    }

    const toastId = toast.loading("Gemini AI is analyzing your wedding card image...");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("isPro", "true");

      const res = await fetch("/api/extract", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to extract card details");
      }

      const result = await res.json();
      const extracted = result.data;

      if (extracted) {
        if (extracted.coupleNames) setCoupleNames(extracted.coupleNames);
        if (extracted.brideDetails) setBrideDetails(extracted.brideDetails);
        if (extracted.groomDetails) setGroomDetails(extracted.groomDetails);
        if (extracted.weddingDate) setWeddingDate(extracted.weddingDate.substring(0, 16));
        if (extracted.weddingDateDisplay) setWeddingDateDisplay(extracted.weddingDateDisplay);
        if (extracted.venueName) setVenueName(extracted.venueName);
        if (extracted.venueAddress) setVenueAddress(extracted.venueAddress);
        if (extracted.mapUrl) setMapUrl(extracted.mapUrl);
        if (extracted.story) {
          setStory(extracted.story);
          // If AI returns a plain text story, put it in the quote field
          const parsedExtracted = parseStory(extracted.story);
          if (typeof parsedExtracted === "object") {
            setStoryData({ ...DEFAULT_STORY_DATA, ...(parsedExtracted as StoryData) });
          } else {
            setStoryData({ ...DEFAULT_STORY_DATA, quote: parsedExtracted });
          }
        }

        if (Array.isArray(extracted.faqs)) {
          setFaqList(extracted.faqs);
        }
        if (Array.isArray(extracted.events)) {
          setEventsList(extracted.events);
        }

        localStorage.setItem(checkKey, "true");
        toast.dismiss(toastId);
        if (result.isMock) {
          toast.success("AI Card Scan Simulated! (Configure GEMINI_API_KEY in .env.local for live Gemini extractions)");
        } else {
          toast.success("Gemini AI successfully extracted and auto-populated all wedding details!");
        }
      }
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err.message || "Failed to analyze wedding card image.");
    }
  };



  const handleSaveInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    const invData = {
      slug: slugInput,
      email: userEmail,
      coupleNames,
      splitCoupleNames,
      coupleNameFontSize,
      heroTagline: heroTagline.trim() || null,
      brideDetails,
      groomDetails,
      brideLineageTitle,
      groomLineageTitle,
      lineageFontSize,
      weddingDate,
      weddingDateDisplay,
      venueName,
      venueAddress,
      mapUrl,
      story: JSON.stringify(storyData),
      theme: inviteTheme,
      fontStyle: inviteFontStyle,
      heroBgType,
      heroBgUrl,
      musicUrl,
      enableMusicAutoplay,
      timelineJson: JSON.stringify(timelineList),
      eventsJson: JSON.stringify(eventsList),
      faqJson: JSON.stringify(faqList),
      galleryJson: JSON.stringify(photosList.map((p) => p.src)),
      enableAccommodations,
      accommodationsTitle,
      enableWeather,
      weatherLocation,
      enableEnvelope,
      envelopeTemplate,
      customVercelUrl: getNormalizedVercelUrl() || null,
      enableLoveTouch,
      loveTouchEmojis,
      loveTouchIntensity,
      enableChildhoodPhotos,
      childhoodTitle,
      childhoodCaption,
      childhoodPhotosJson: JSON.stringify(childhoodPhotos),
      rsvpDeadline: rsvpDeadline || null,
      razorpayKeyId,
      upiVpa,
      upiQrCodeUrl,
      enableGiftRegistry,
    };

    try {
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(invData),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || "Failed to save. Please try again.");
        return;
      }

      setPreviewKey((prev) => prev + 1);
      toast.success("✨ Celebration Portal Saved!", {
        description: `Live at /invite/${slugInput}`,
      });
    } catch (err) {
      toast.error("Network error — could not save to database. Please check your connection.");
    }
  };

  const handleDeleteAccount = async () => {
    if (isDemoUser || userEmail === "demo@vivahaluxe.com") {
      toast.error("Showcase Account!", {
        description: "The evaluation showcase demo account cannot be deleted.",
      });
      return;
    }
    setDeleteDialogOpen(true);
  };

  const handleDeleteAccountConfirmed = async () => {
    setDeleteLoading(true);
    try {
      toast.loading("Deleting your celebration portals and account data...");
      const res = await fetch("/api/auth/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail }),
      });
      const data = await res.json();
      toast.dismiss();

      if (!res.ok && data.error) {
        toast.error(data.error);
        setDeleteLoading(false);
        return;
      }

      // Remove from localStorage mock registry
      try {
        const regStr = localStorage.getItem("vivaha_registered_users") || "{}";
        const regList = JSON.parse(regStr);
        if (regList[userEmail.toLowerCase()]) {
          delete regList[userEmail.toLowerCase()];
          localStorage.setItem("vivaha_registered_users", JSON.stringify(regList));
        }
      } catch (e) {}

      await fetch("/api/auth/session", { method: "DELETE" });
      toast.success("Account and all associated wedding landing pages deleted permanently.");
      setDeleteDialogOpen(false);
      router.push("/");
    } catch (err: any) {
      toast.dismiss();
      toast.error(err?.message || "Failed to delete account");
    } finally {
      setDeleteLoading(false);
    }
  };

  // Construct Short Personalized Digital Card URL
  const getInviteCardUrl = () => {
    const configuredUrl = getNormalizedVercelUrl();
    const cleanDomain = customDomain.trim().replace(/\/$/, "");
    const params = new URLSearchParams();
    if (guestNameInput.trim()) params.set("g", guestNameInput.trim());
    if (inviteNoteInput.trim()) params.set("n", inviteNoteInput.trim());
    if (cardTheme) params.set("t", cardTheme);
    const qs = params.toString();
    const base = configuredUrl || `${cleanDomain}/invite/${slugInput}`;
    return qs ? `${base}${configuredUrl ? "/" : ""}?${qs}` : base;
  };

  const handleSendWhatsAppCard = () => {
    const inviteUrl = getInviteCardUrl();
    const text = `✨ *ROYAL WEDDING INVITATION* ✨\n\nDearest *${guestNameInput}*,\n\nWith hearts full of love, we request the honor of your presence at our royal wedding celebration:\n\n👰 *${coupleNames.toUpperCase()}* 🤵\n\n🗓 *Date*: ${weddingDateDisplay}\n📍 *Location*: ${venueName}\n\n💌 *Tap below to view your personalized digital invitation card & RSVP online*:\n${inviteUrl}\n\nWith warm regards,\n${coupleNames}`;

    const cleanPhone = guestPhoneInput.replace(/[^0-9]/g, "");
    const waUrl = cleanPhone
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(text)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;

    window.open(waUrl, "_blank");
    toast.success("Opened WhatsApp with your personalized digital card link!");
  };

  const handleSendEmailCard = async () => {
    if (!guestEmailInput) {
      toast.error("Please enter a guest email address to send invitation.");
      return;
    }
    setSendingEmail(true);
    const inviteUrl = getInviteCardUrl();
    try {
      const res = await fetch("/api/invitations/send-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestEmail: guestEmailInput,
          guestName: guestNameInput,
          coupleNames,
          weddingDate: weddingDateDisplay,
          venue: venueName,
          note: inviteNoteInput,
          inviteUrl,
          theme: cardTheme,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Royal invitation email dispatched to ${guestEmailInput}!`);
      } else {
        toast.error(data.error || "Failed to dispatch email");
      }
    } catch (err) {
      toast.error("Could not connect to SMTP mail dispatch endpoint.");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleCopyInviteText = () => {
    const inviteUrl = getInviteCardUrl();
    const text = `✨ ROYAL WEDDING INVITATION ✨\n\nDearest ${guestNameInput},\n\nWe request the honor of your presence at our royal wedding celebration:\n\n${coupleNames}\nDate: ${weddingDateDisplay}\nLocation: ${venueName}\n\nView Digital Card & RSVP Online:\n${inviteUrl}`;
    navigator.clipboard.writeText(text);
    toast.success("Invitation message & direct URL copied to clipboard!");
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoSrcInput) return;
    const newPhoto = { id: Date.now().toString(), src: photoSrcInput, caption: photoCaptionInput || "Wedding Moment", category: photoCategoryInput };
    const updated = [newPhoto, ...photosList];
    setPhotosList(updated);
    setPhotoSrcInput("");
    setPhotoCaptionInput("");

    // Persist to DB immediately
    try {
      await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slugInput,
          email: userEmail,
          galleryJson: JSON.stringify(updated.map((p) => p.src)),
        }),
      });
    } catch {}
    toast.success("Photo published to gallery!");
  };

  // Show spinner while session is loading — prevents the "Please Sign In" flash
  if (sessionLoading || (!isAuthenticated && !sessionUser)) {
    return (
      <div className="min-h-screen bg-[#22201E] flex flex-col items-center justify-center gap-4 text-[#FAF8F5]">
        <div className="w-12 h-12 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs uppercase tracking-widest text-[#C4B7A6]">Loading your studio...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#22201E] flex flex-col items-center justify-center p-6 text-[#FAF8F5]">
        <h1 className="font-serif text-3xl mb-4">Please Sign In</h1>
        <p className="text-xs text-[#C4B7A6] mb-6">You must authenticate to configure your wedding landing page.</p>
        <Link href="/auth/login" className="px-6 py-3 bg-[#D4AF37] text-[#1F1D1A] font-bold text-xs uppercase tracking-widest rounded-xs">
          Go to Sign In
        </Link>
      </div>
    );
  }

  const currentThemeObj = INVITE_THEMES.find((t) => t.key === inviteTheme) || INVITE_THEMES[0];

  const filteredWaContacts = waContactsList.filter((c) => {
    const q = waContactsSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      (c.name && c.name.toLowerCase().includes(q)) ||
      (c.pushName && c.pushName.toLowerCase().includes(q)) ||
      (c.number && c.number.includes(q)) ||
      (c.id && c.id.toLowerCase().includes(q))
    );
  });

  const filteredRsvpContacts = rsvps.filter((r) => {
    const q = waContactsSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      (r.guestName && r.guestName.toLowerCase().includes(q)) ||
      (r.phone && r.phone.includes(q)) ||
      (r.email && r.email.toLowerCase().includes(q))
    );
  });

  return (
    <>
    <div className="min-h-screen bg-[#FAF8F5] text-[#22201E] py-3 sm:py-6 md:py-10 px-2 sm:px-4 md:px-8">
      <main className="max-w-6xl mx-auto px-1 sm:px-4 py-2 sm:py-6">

        {/* Tab 1: Invites & Full Profile Details */}
        {sessionUser?.impersonatedBySuperAdmin && (
          <div className="bg-amber-950 border border-amber-500/60 text-amber-100 px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-sm flex flex-col sm:flex-row items-center justify-between gap-2.5 shadow-md mb-4">
            <div className="flex items-center gap-2 text-xs text-center sm:text-left">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>Super Admin Mode:</strong> Configuring Couple Studio on behalf of{" "}
                <span className="underline">{sessionUser.name || sessionUser.email}</span> ({sessionUser.email})
              </span>
            </div>
            <button
              type="button"
              onClick={handleReturnToSuperAdmin}
              disabled={exitingImpersonation}
              className="bg-amber-500 hover:bg-amber-400 text-gray-950 px-3.5 py-1.5 rounded-xs text-[11px] sm:text-xs font-bold uppercase tracking-wider shrink-0 transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{exitingImpersonation ? "Returning..." : "Return to Super Admin"}</span>
            </button>
          </div>
        )}

        <div className="bg-emerald-900 text-white px-3.5 sm:px-5 py-2 sm:py-3 rounded-sm flex flex-col sm:flex-row items-center justify-between gap-2.5 shadow-md mb-4">
          <div className="flex items-center gap-2 text-xs text-center sm:text-left">
            <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0 hidden sm:inline-block" />
            <span>Need assistance or database help? Chat directly with Platform Support (+91 70124 06453).</span>
          </div>
          <a
            href="https://wa.me/917012406453?text=Hello%20VivahaLuxe%20Support%2C%20I%20need%20help%20with%20my%20wedding%20invitation"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#25D366] hover:bg-[#20BD5A] text-white px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider shrink-0 transition-all"
          >
            Chat on WhatsApp
          </a>
        </div>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-[#E8E2D9]">
          <div>
            <div className="flex items-center space-x-2 text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-[#888178] mb-1">
              <Unlock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#C4B7A6]" />
              <span>Couple Studio Dashboard</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#22201E]">Wedding Website Configurator</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full lg:w-auto">
            <Link
              href={getNormalizedVercelUrl() || `/invite/${slugInput}`}
              target="_blank"
              className="flex-1 sm:flex-none justify-center px-3 sm:px-4 py-1.5 sm:py-2 bg-emerald-800 text-white text-[11px] sm:text-xs uppercase tracking-widest hover:bg-emerald-700 transition-colors flex items-center gap-1.5 rounded-xs font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">Preview Live</span>
            </Link>

            <PwaInstallButton variant="secondary" size="sm" label="Install Studio" className="flex-1 sm:flex-none justify-center rounded-xs" />

            <Link
              href="/"
              className="flex-1 sm:flex-none justify-center px-3 sm:px-4 py-1.5 sm:py-2 bg-[#22201E] text-white text-[11px] sm:text-xs uppercase tracking-widest hover:bg-[#3A3632] transition-colors flex items-center gap-1.5 rounded-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Hub</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex-none px-3 sm:px-4 py-1.5 sm:py-2 bg-red-600 text-white text-[11px] sm:text-xs uppercase tracking-widest hover:bg-red-700 transition-colors flex items-center gap-1.5 rounded-xs font-bold shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Active Logged-In Couple Profile Banner */}
        <div className="bg-white p-3 sm:p-4 rounded-sm border border-[#E8E2D9] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 my-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#FAF8F5] border border-[#D4AF37] flex items-center justify-center text-[#D4AF37] shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#22201E]">Logged in:</span>
                <span className="text-xs sm:text-sm font-serif font-bold text-emerald-800 truncate">{coupleNames}</span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-[#888178] font-mono mt-0.5 truncate">
                Live Portal: {getNormalizedVercelUrl() || `/invite/${slugInput}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-2 sm:gap-3 border-t md:border-t-0 pt-2 md:pt-0 border-[#E8E2D9]">
            <div className="bg-[#FAF8F5] border border-[#E8E2D9] px-2.5 sm:px-3.5 py-1 rounded-full flex items-center gap-1.5 shadow-2xs">
              <Eye className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold text-[#22201E]">Visitors:</span>
              <span className="text-[11px] sm:text-xs font-mono font-extrabold text-emerald-700 bg-emerald-50 px-1.5 sm:px-2 py-0.5 rounded-full border border-emerald-200">
                {viewCount}
              </span>
            </div>
            <span className="text-[10px] sm:text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2 sm:px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
              <span>Verified</span>
            </span>
          </div>
        </div>

        {/* Display Advertisement banner only for Free plan real users */}
        {userPlan === "FREE" && !isDemoUser && <AdBanner slot="admin" className="my-2" />}

        {/* Tabs */}
        <div className="flex border-b border-[#E8E2D9] gap-1 sm:gap-3 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 font-medium text-xs sm:text-sm border-b-2 transition-colors shrink-0 ${
              activeTab === "dashboard" ? "border-[#22201E] text-[#22201E] font-bold" : "border-transparent text-[#888178]"
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 shrink-0" />
            <span>Dashboard Overview</span>
          </button>

          <button
            onClick={() => setActiveTab("invites")}
            className={`flex items-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 font-medium text-xs sm:text-sm border-b-2 transition-colors shrink-0 ${
              activeTab === "invites" ? "border-[#22201E] text-[#22201E] font-bold" : "border-transparent text-[#888178]"
            }`}
          >
            <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-700 shrink-0" />
            <span>Full Profile Details &amp; Themes</span>
          </button>

          <button
            onClick={() => setActiveTab("hero")}
            className={`flex items-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 font-medium text-xs sm:text-sm border-b-2 transition-colors shrink-0 ${
              activeTab === "hero" ? "border-[#22201E] text-[#22201E] font-bold" : "border-transparent text-[#888178]"
            }`}
          >
            <Film className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 shrink-0" />
            <span>Hero Media &amp; Audio Studio</span>
          </button>

          <button
            onClick={() => setActiveTab("photos")}
            className={`flex items-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 font-medium text-xs sm:text-sm border-b-2 transition-colors shrink-0 ${
              activeTab === "photos" ? "border-[#22201E] text-[#22201E] font-bold" : "border-transparent text-[#888178]"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 shrink-0" />
            <span>Photo Gallery</span>
          </button>

          <button
            onClick={() => setActiveTab("whatsapp")}
            className={`flex items-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 font-medium text-xs sm:text-sm border-b-2 transition-colors shrink-0 ${
              activeTab === "whatsapp" ? "border-[#22201E] text-[#22201E] font-bold" : "border-transparent text-[#888178]"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-600 shrink-0" />
            <span>WhatsApp Studio</span>
          </button>

          <button
            onClick={() => setActiveTab("card")}
            className={`flex items-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 font-medium text-xs sm:text-sm border-b-2 transition-colors shrink-0 ${
              activeTab === "card" ? "border-[#22201E] text-[#22201E] font-bold" : "border-transparent text-[#888178]"
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#25D366] shrink-0" />
            <span>Personalize &amp; Send Invitation</span>
          </button>

          <button
            onClick={() => setActiveTab("rsvps")}
            className={`flex items-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 font-medium text-xs sm:text-sm border-b-2 transition-colors shrink-0 ${
              activeTab === "rsvps" ? "border-[#22201E] text-[#22201E] font-bold" : "border-transparent text-[#888178]"
            }`}
          >
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Guest RSVPs ({rsvps.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("registry")}
            className={`flex items-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 font-medium text-xs sm:text-sm border-b-2 transition-colors shrink-0 ${
              activeTab === "registry" ? "border-[#22201E] text-[#22201E] font-bold" : "border-transparent text-[#888178]"
            }`}
          >
            <Gift className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 shrink-0" />
            <span>🎁 Gift Shop &amp; Shagun</span>
          </button>

          {!isDemoUser && (
            <button
              onClick={() => setActiveTab("bulk-print")}
              className={`flex items-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 font-medium text-xs sm:text-sm border-b-2 transition-colors shrink-0 ${
                activeTab === "bulk-print" ? "border-[#22201E] text-[#22201E] font-bold" : "border-transparent text-[#888178]"
              }`}
            >
              <Printer className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 shrink-0" />
              <span>🖨️ Physical Bulk Print ({userOrders.length})</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab("billing")}
            className={`flex items-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 font-medium text-xs sm:text-sm border-b-2 transition-colors shrink-0 ${
              activeTab === "billing" ? "border-[#662D91] text-[#662D91] font-bold" : "border-transparent text-[#888178]"
            }`}
          >
            <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#662D91] shrink-0" />
            <span>💎 Pro Plan &amp; Billing (₹499)</span>
          </button>
        </div>

        {/* Tab 0: Dashboard Overview */}
        {activeTab === "dashboard" && (
          <div className="space-y-6 mt-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#22201E]">Dashboard Overview</h2>
              <p className="text-xs text-[#888178] mt-1">A high-level summary of your invitation's performance and status.</p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
              <div className="bg-white border border-[#E8E2D9] p-3 sm:p-5 rounded-sm shadow-2xs flex flex-col items-center text-center">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mb-2 sm:mb-3 shrink-0">
                  <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <p className="text-[9px] sm:text-[10px] text-[#888178] uppercase font-bold tracking-wider">Unique Visitors</p>
                <p className="text-2xl sm:text-3xl font-serif font-bold text-[#22201E] mt-1">{viewCount}</p>
              </div>

              <div className="bg-white border border-[#E8E2D9] p-3 sm:p-5 rounded-sm shadow-2xs flex flex-col items-center text-center">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 mb-2 sm:mb-3 shrink-0">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <p className="text-[9px] sm:text-[10px] text-[#888178] uppercase font-bold tracking-wider">Total RSVPs</p>
                <p className="text-2xl sm:text-3xl font-serif font-bold text-[#22201E] mt-1">{rsvps.length}</p>
              </div>

              <div className="bg-white border border-[#E8E2D9] p-3 sm:p-5 rounded-sm shadow-2xs flex flex-col items-center text-center">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mb-2 sm:mb-3 shrink-0">
                  <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <p className="text-[9px] sm:text-[10px] text-[#888178] uppercase font-bold tracking-wider">Gallery Photos</p>
                <p className="text-2xl sm:text-3xl font-serif font-bold text-[#22201E] mt-1">{photosList.length}</p>
              </div>

              <div className="bg-white border border-[#E8E2D9] p-3 sm:p-5 rounded-sm shadow-2xs flex flex-col items-center text-center">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 mb-2 sm:mb-3 shrink-0">
                  <Printer className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <p className="text-[9px] sm:text-[10px] text-[#888178] uppercase font-bold tracking-wider">Print Orders</p>
                <p className="text-2xl sm:text-3xl font-serif font-bold text-[#22201E] mt-1">{userOrders.length}</p>
              </div>

              <div className="bg-white border border-[#E8E2D9] p-3 sm:p-5 rounded-sm shadow-2xs flex flex-col items-center text-center col-span-2 sm:col-span-1">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 mb-2 sm:mb-3 shrink-0">
                  <Crown className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <p className="text-[9px] sm:text-[10px] text-[#888178] uppercase font-bold tracking-wider">Subscription Plan</p>
                <p className="text-lg sm:text-xl font-serif font-bold text-[#22201E] mt-1 sm:mt-2">{userPlan === "PRO" ? "PRO" : "FREE"}</p>
              </div>
            </div>
            
            {userPlan === "FREE" && (
              <div className="bg-[#FAF8F5] border border-dashed border-amber-300 p-6 rounded-sm text-center">
                <Crown className="w-8 h-8 text-amber-500 mx-auto mb-2 opacity-50" />
                <h3 className="font-serif text-lg font-bold text-[#22201E]">Upgrade to Pro</h3>
                <p className="text-xs text-[#55514C] mt-1 max-w-md mx-auto">Remove partner advertisements and get full premium access to all luxury templates. Visit the Billing tab to upgrade.</p>
                <button onClick={() => setActiveTab("billing")} className="mt-4 px-6 py-2 bg-[#D4AF37] text-black text-xs font-bold uppercase tracking-widest rounded-xs">
                  View Billing
                </button>
              </div>
            )}

            {/* Couple Account Linking Card */}
            <div className="bg-white border border-[#E8E2D9] p-6 sm:p-8 rounded-sm shadow-2xs space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-[#E8E2D9] pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Link2 className="w-5 h-5 text-[#D4AF37]" />
                    <h3 className="font-serif text-xl sm:text-2xl text-[#22201E]">Link/Merge Couple Accounts</h3>
                  </div>
                  <p className="text-xs text-[#888178] mt-1">
                    Connect both the bride&apos;s and groom&apos;s separate user accounts to manage this unified celebration together. Both accounts remain independent for sign-in while sharing RSVPs, timeline, and alerts.
                  </p>
                </div>
              </div>

              {sessionUser && (sessionUser.partnerEmail || sessionUser.partnerUser) ? (
                <div className="bg-[#FAF8F5] border border-[#D4AF37] p-5 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#112A21] text-white flex items-center justify-center font-bold">
                      <UserCheck className="w-5 h-5 text-[#D4AF37]" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-[#D4AF37] font-bold">Connected Co-Host</span>
                      <p className="font-serif text-base text-[#22201E] font-semibold">
                        {sessionUser.partnerUser?.name || sessionUser.partnerEmail}
                      </p>
                      <p className="text-xs text-[#888178]">{sessionUser.partnerEmail}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleUnlinkPartner}
                    disabled={partnerLoading}
                    className="px-4 py-2 border border-rose-300 text-rose-700 hover:bg-rose-50 rounded-xs text-xs uppercase tracking-wider font-bold transition-all flex items-center gap-1.5 shrink-0"
                  >
                    <Unlink className="w-3.5 h-3.5" />
                    <span>{partnerLoading ? "Processing..." : "Unlink Partner"}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      placeholder="Enter partner's email address (e.g. priya@example.com)..."
                      value={partnerEmailInput}
                      onChange={(e) => setPartnerEmailInput(e.target.value)}
                      className="flex-1 px-4 py-2.5 border border-[#E8E2D9] rounded-xs text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                    <button
                      onClick={handleLinkPartner}
                      disabled={partnerLoading || !partnerEmailInput.trim()}
                      className="px-6 py-2.5 bg-[#112A21] text-[#FAF8F5] hover:bg-[#1b4335] disabled:opacity-50 rounded-xs text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shrink-0"
                    >
                      <UserPlus className="w-4 h-4 text-[#D4AF37]" />
                      <span>{partnerLoading ? "Linking..." : "Link Partner Account"}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-[#888178] italic">
                    * Note: Once linked, whether your partner logs in with Google or email, they will automatically land on this exact Studio dashboard.
                  </p>
                </div>
              )}
            </div>

            {/* Wedding Day Weather Broadcast Hub */}
            <div className="bg-white border border-[#E8E2D9] p-6 sm:p-8 rounded-sm shadow-2xs space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-[#E8E2D9] pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <CloudRain className="w-5 h-5 text-[#D4AF37]" />
                    <h3 className="font-serif text-xl sm:text-2xl text-[#22201E]">Wedding Day Weather &amp; Automated Alerts</h3>
                  </div>
                  <p className="text-xs text-[#888178] mt-1">
                    Powered by the free Open-Meteo API. Preview your celebration day weather forecast and broadcast helpful attire and travel advisories via Email and WhatsApp.
                  </p>
                </div>
              </div>

              {/* Weather Widget Preview */}
              <div className="bg-[#FAF8F5] border border-[#E8E2D9] p-4 rounded-sm space-y-2">
                <span className="text-[10px] uppercase tracking-wider text-[#888178] font-bold">Live Invitation Card Weather Preview</span>
                <WeatherWidget
                  venueName={venueAddress ? `${venueAddress}, ${venueName}` : venueName || sessionUser?.venueName || "Bengaluru, India"}
                  weddingDate={weddingDate || new Date().toISOString()}
                  accentClass="text-[#D4AF37]"
                />
              </div>

              {/* Broadcast Controls */}
              <div className="space-y-5 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center justify-between text-xs uppercase font-bold tracking-wider text-[#55514C] mb-2">
                      <span>Target Audience</span>
                      <span className="text-[10px] text-emerald-600 font-normal normal-case">✓ Auto-saved locally</span>
                    </label>
                    <select
                      value={weatherRecipients}
                      onChange={(e) => setWeatherRecipients(e.target.value)}
                      className="w-full px-3 py-2.5 border border-[#E8E2D9] rounded-xs text-sm bg-white focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="all">All Confirmed Guests &amp; Couple ({rsvps.filter(r => r.attending?.toLowerCase() === "yes").length} Guests + Couple)</option>
                      <option value="guests">Confirmed Guests Only ({rsvps.filter(r => r.attending?.toLowerCase() === "yes").length} Guests)</option>
                      <option value="couple">Couple &amp; Co-Hosts Only</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider text-[#55514C] mb-2">Delivery Channels</label>
                    <div className="flex items-center gap-4 h-10">
                      <label className="flex items-center gap-2 cursor-pointer text-sm">
                        <input
                          type="checkbox"
                          checked={weatherChannels.includes("email")}
                          onChange={(e) => {
                            if (e.target.checked) setWeatherChannels(prev => [...prev, "email"]);
                            else setWeatherChannels(prev => prev.filter(c => c !== "email"));
                          }}
                          className="accent-[#112A21] w-4 h-4 rounded-xs"
                        />
                        <span>Email Advisories</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-sm">
                        <input
                          type="checkbox"
                          checked={weatherChannels.includes("whatsapp")}
                          onChange={(e) => {
                            if (e.target.checked) setWeatherChannels(prev => [...prev, "whatsapp"]);
                            else setWeatherChannels(prev => prev.filter(c => c !== "whatsapp"));
                          }}
                          className="accent-[#112A21] w-4 h-4 rounded-xs"
                        />
                        <span>WhatsApp Alerts</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider text-[#55514C] mb-2">
                    Optional Host Note / Wardrobe Reminder
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Since the reception is outdoors on the garden lawn, we recommend carrying a light pashmina or comfortable block heels..."
                    value={weatherCustomNote}
                    onChange={(e) => setWeatherCustomNote(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E8E2D9] rounded-xs text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleSendWeatherAlerts}
                    disabled={weatherAlertSending || weatherChannels.length === 0}
                    className="px-8 py-3 bg-[#112A21] text-[#FAF8F5] hover:bg-[#1b4335] disabled:opacity-50 rounded-xs text-xs font-bold uppercase tracking-widest transition-all shadow-md flex items-center gap-2"
                  >
                    <Send className="w-4 h-4 text-[#D4AF37]" />
                    <span>{weatherAlertSending ? "Broadcasting Advisories..." : "Broadcast Weather Advisory Now"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 1: Invites & Full Profile Details */}
        {activeTab === "invites" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white border border-[#E8E2D9] p-6 sm:p-8 rounded-sm shadow-2xs space-y-6">
              <h2 className="font-serif text-2xl">Configure Custom Landing Page details</h2>

              {/* Premium AI Wedding Card Scanner */}
              <div className="p-4 bg-gradient-to-r from-amber-50/50 to-[#FAF8F5] border border-amber-200/60 rounded-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-5 h-5 text-[#D4AF37] animate-pulse" />
                    <div>
                      <h3 className="font-bold text-xs uppercase tracking-wider text-[#22201E] flex items-center gap-1.5">
                        <span>AI Wedding Card Scanner</span>
                        <span className="bg-[#D4AF37]/20 text-[#8F741C] text-[9px] px-1.5 py-0.5 rounded font-bold">PRO</span>
                      </h3>
                      <p className="text-[10px] text-[#66625D]">Auto-extract all invitation details using Google Gemini AI (One-time helper).</p>
                    </div>
                  </div>
                </div>

                <div className="pt-1 flex items-center gap-3">
                  <label className={`px-4 py-2 rounded-xs text-[10px] font-bold uppercase tracking-wider transition-all shadow-2xs ${
                    userPlan !== "PRO"
                      ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                      : "bg-[#22201E] hover:bg-[#3A3632] text-white cursor-pointer"
                  }`}>
                    <span>Scan Wedding Card Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={userPlan !== "PRO"}
                      onChange={handleAiExtractDetails}
                      className="hidden"
                    />
                  </label>
                  {userPlan !== "PRO" && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("billing")}
                      className="text-[10px] text-amber-700 italic underline hover:text-amber-900 transition-colors"
                    >
                      Upgrade to PRO to unlock this AI assistant →
                    </button>
                  )}
                </div>
              </div>

              <form onSubmit={handleSaveInvitation} className="space-y-4">
                {/* Custom URL Link & Purchased Domain Hub */}
                <div className="bg-[#FAF8F5] p-4 rounded-xs border border-[#E8E2D9] space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C]">
                      Custom Landing Page URL &amp; Domain
                    </label>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                      🌐 SEO Friendly Link
                    </span>
                  </div>

                  {/* Custom Slug Input with Live Availability Check */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#888178] text-[11px]">Invitation URL Slug:</span>
                      {slugChecking ? (
                        <span className="text-[11px] text-[#888178] animate-pulse">Checking link availability...</span>
                      ) : slugStatus.available === true ? (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          ✓ {slugStatus.message}
                        </span>
                      ) : slugStatus.available === false ? (
                        <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          {slugStatus.message}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center">
                      <span className="bg-gray-100 border border-r-0 border-[#E8E2D9] px-3 py-2 text-xs text-gray-500 rounded-l-xs font-mono select-none">
                        vivahaluxe.com/invite/
                      </span>
                      <input
                        type="text"
                        value={slugInput}
                        onChange={(e) => setSlugInput(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                        placeholder="e.g. sahal-and-sahala"
                        className={`flex-1 bg-white border border-[#E8E2D9] px-3.5 py-2 text-xs rounded-r-xs font-bold font-mono focus:outline-none transition-colors ${
                          slugStatus.available === false ? "border-rose-400 focus:border-rose-500 text-rose-900" : "text-emerald-900 focus:border-emerald-600"
                        }`}
                      />
                    </div>
                    <p className="text-[10px] text-[#888178] italic">
                      Couples can share this customized link on WhatsApp, Instagram, or printed invitation cards.
                    </p>
                  </div>

                  {/* Custom Vercel / Hosted URL Configuration */}
                  <div className="pt-3 border-t border-[#E8E2D9] space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C]">
                        Custom Vercel / Hosted Invitation URL (Optional)
                      </label>
                      {getNormalizedVercelUrl() && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                          Active Invitation Link
                        </span>
                      )}
                    </div>
                    <input
                      type="url"
                      value={customVercelUrl}
                      onChange={(e) => setCustomVercelUrl(e.target.value)}
                      placeholder="e.g. https://shirin-shiyas.vercel.app/"
                      className="w-full bg-white border border-[#E8E2D9] px-3.5 py-2 text-xs rounded-xs font-mono font-medium focus:border-emerald-600 outline-none"
                    />
                    <p className="text-[10px] text-[#888178] leading-relaxed">
                      If set (e.g. <span className="font-mono">https://shirin-shiyas.vercel.app/</span>), all generated invitation links (WhatsApp, Email, Copy Link, and Preview Live) will use this URL instead of <span className="font-mono">/invite/{slugInput}</span>. Click <strong>Save All Studio Changes</strong> to save to database.
                    </p>
                  </div>

                  {/* Purchased Custom Domain Section (PRO Feature Only) */}
                  <div className="pt-3 border-t border-[#E8E2D9] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#55514C]">
                          Purchased Custom Domain
                        </span>
                        {userPlan === "PRO" ? (
                          <span className="text-[10px] font-bold bg-amber-500/10 text-amber-700 border border-amber-500/30 px-2 py-0.5 rounded">
                            👑 PRO Feature
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold bg-gray-200 text-gray-700 px-2 py-0.5 rounded">
                            🔒 PRO Only
                          </span>
                        )}
                      </div>
                      {customDomainStatus === "ACTIVE" && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                          🟢 Active &amp; Verified
                        </span>
                      )}
                    </div>

                    {userPlan !== "PRO" ? (
                      <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                        <p className="text-[#6D5A2B] leading-relaxed">
                          Connect your own purchased domain (e.g. <strong className="font-mono">sahalandsahala.com</strong>) to your website.
                        </p>
                        <button
                          type="button"
                          onClick={() => setProUpgradeModalOpen(true)}
                          className="px-3.5 py-1.5 bg-[#D4AF37] text-white rounded-xs text-[10px] font-bold uppercase tracking-wider hover:bg-[#B89528] shrink-0"
                        >
                          Upgrade to PRO
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row items-stretch gap-2">
                          <input
                            type="text"
                            value={purchasedDomainInput}
                            onChange={(e) => setPurchasedDomainInput(e.target.value.toLowerCase().trim())}
                            placeholder="e.g. sahalandsahala.com or www.sahalandsahala.com"
                            className="flex-1 bg-white border border-[#E8E2D9] px-3.5 py-2 text-xs rounded-xs font-mono font-medium focus:border-[#D4AF37] outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleSaveDomainSettings}
                            disabled={domainSaving || slugStatus.available === false}
                            className="px-4 py-2 bg-[#22201E] text-white rounded-xs text-xs font-bold uppercase tracking-wider hover:bg-[#3A3632] disabled:opacity-50"
                          >
                            {domainSaving ? "Saving..." : "Save Domain"}
                          </button>
                          {purchasedDomainInput && (
                            <button
                              type="button"
                              onClick={handleVerifyDns}
                              disabled={domainVerifying}
                              className="px-4 py-2 bg-emerald-700 text-white rounded-xs text-xs font-bold uppercase tracking-wider hover:bg-emerald-800 disabled:opacity-50"
                            >
                              {domainVerifying ? "Checking..." : "Verify DNS"}
                            </button>
                          )}
                        </div>

                        {/* DNS Record Setup & Vercel Embed Code Generator */}
                        {purchasedDomainInput && (
                          <div className="bg-white p-3 rounded-xs border border-[#E8E2D9] text-xs space-y-2">
                            <div className="font-bold text-[#3D3A36] uppercase tracking-wider text-[10px]">
                              DNS Configuration for {purchasedDomainInput}:
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono bg-gray-50 p-2.5 rounded border border-gray-200">
                              <div>
                                <span className="text-gray-500 block text-[10px]">CNAME Record (for www):</span>
                                <strong>www</strong> &rarr; <span className="text-emerald-700 font-bold">cname.vercel-dns.com</span>
                              </div>
                              <div>
                                <span className="text-gray-500 block text-[10px]">A Record (for root @):</span>
                                <strong>@</strong> &rarr; <span className="text-emerald-700 font-bold">76.76.21.21</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1 flex-wrap gap-2">
                              <span>DNS propagation takes between 5 mins to 24 hours.</span>
                              <button
                                type="button"
                                onClick={() => setShowVercelEmbedCode(!showVercelEmbedCode)}
                                className="text-emerald-700 hover:underline font-bold"
                              >
                                {showVercelEmbedCode ? "Hide Vercel / HTML Embed Code" : "⚡ Get Vercel / HTML Embed Code"}
                              </button>
                            </div>

                            {/* Vercel / Custom HTML Embed Code Generator */}
                            {showVercelEmbedCode && (
                              <div className="mt-2 p-3 bg-gray-900 text-gray-100 rounded text-[11px] space-y-2 font-mono">
                                <div className="flex items-center justify-between text-gray-300 font-sans text-xs">
                                  <span className="font-bold text-amber-400">⚡ Full-Bleed Vercel / Standalone HTML Embed Code</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const pageTitle = coupleNames ? `${coupleNames.replace(/[\n\r]+/g, " ")} - Wedding Celebration` : "Wedding Celebration";
                                      const code = `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${pageTitle}</title>\n  <style>body,html{margin:0;padding:0;width:100%;height:100%;overflow:hidden;}iframe{width:100%;height:100%;border:none;}</style>\n</head>\n<body>\n  <iframe src="${window.location.origin}/invite/${slugInput}" allowfullscreen></iframe>\n</body>\n</html>`;
                                      navigator.clipboard.writeText(code);
                                      toast.success("Vercel / HTML Embed Code copied to clipboard!");
                                    }}
                                    className="px-2.5 py-1 bg-amber-500 text-black font-bold font-sans rounded text-[10px] hover:bg-amber-400"
                                  >
                                    Copy Code
                                  </button>
                                </div>
                                <pre className="overflow-x-auto p-2 bg-black/40 rounded text-[10px] text-emerald-400 leading-relaxed">
{`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${coupleNames ? `${coupleNames.replace(/[\n\r]+/g, " ")} - Wedding Celebration` : "Wedding Celebration"}</title>
  <style>body,html{margin:0;padding:0;width:100%;height:100%;overflow:hidden;}iframe{width:100%;height:100%;border:none;}</style>
</head>
<body>
  <iframe src="${typeof window !== "undefined" ? window.location.origin : "https://vivahaluxe.com"}/invite/${slugInput}" allowfullscreen></iframe>
</body>
</html>`}
                                </pre>
                                <p className="text-[10px] text-amber-300 font-sans italic pt-1">
                                  💡 <strong>Local Test Note:</strong> Keep <code className="bg-black/50 px-1 py-0.5 rounded font-mono text-amber-200">npm run dev</code> running in your terminal so <code className="bg-black/50 px-1 py-0.5 rounded font-mono text-amber-200">http://localhost:3000</code> is online!
                                </p>
                              </div>
                            )}
                            {/* Interactive Step-by-Step Custom Domain & Vercel Guide */}
                            <div className="pt-2 border-t border-gray-200">
                              <button
                                type="button"
                                onClick={() => setShowDomainGuide(!showDomainGuide)}
                                className="w-full py-2 px-3 bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-amber-900 rounded text-xs font-bold flex items-center justify-between transition-colors"
                              >
                                <span className="flex items-center gap-1.5">
                                  <span>📖</span>
                                  <span>Need Setup Help? View Complete Custom Domain &amp; Vercel Guide</span>
                                </span>
                                <span>{showDomainGuide ? "▲ Hide Guide" : "▼ Read Guide"}</span>
                              </button>

                              {showDomainGuide && (
                                <div className="mt-2 p-4 bg-amber-50/50 border border-amber-200 rounded text-xs space-y-3.5 text-[#3D3A36] font-sans leading-relaxed">
                                  <div className="border-b border-amber-200 pb-2">
                                    <h4 className="font-bold text-amber-900 text-sm font-serif">Complete Custom Domain &amp; Vercel Setup Manual</h4>
                                    <p className="text-[11px] text-amber-800 opacity-90">Follow these step-by-step methods to link your purchased domain or Vercel project.</p>
                                  </div>

                                  {/* Method 1: Direct DNS Record (Recommended) */}
                                  <div className="space-y-1.5">
                                    <h5 className="font-bold text-xs text-[#22201E] uppercase tracking-wider flex items-center gap-1.5">
                                      <span className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center text-[10px] shrink-0 font-mono">1</span>
                                      <span>Method A: Direct Custom Domain DNS Record (Recommended for PRO)</span>
                                    </h5>
                                    <ol className="list-decimal list-inside space-y-1 text-[11px] pl-2 text-gray-700">
                                      <li>Log into your Domain Registrar (GoDaddy, Namecheap, Cloudflare, Hostinger, Google Domains).</li>
                                      <li>Navigate to <strong>DNS Management</strong> / <strong>Manage DNS Records</strong>.</li>
                                      <li>Add a <strong>CNAME Record</strong>: Host = <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-emerald-800">www</code>, Points to = <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-emerald-800">cname.vercel-dns.com</code>.</li>
                                      <li>Add an <strong>A Record</strong>: Host = <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-emerald-800">@</code>, Points to = <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-emerald-800">76.76.21.21</code>.</li>
                                      <li>Type your domain in the input box above and click <strong>Save Domain</strong> &amp; <strong>Verify DNS</strong>.</li>
                                    </ol>
                                  </div>

                                  {/* Method 2: Vercel HTML Embed Code */}
                                  <div className="space-y-1.5 border-t border-amber-200/60 pt-2">
                                    <h5 className="font-bold text-xs text-[#22201E] uppercase tracking-wider flex items-center gap-1.5">
                                      <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px] shrink-0 font-mono">2</span>
                                      <span>Method B: Vercel Project Deployment via HTML Embed</span>
                                    </h5>
                                    <ol className="list-decimal list-inside space-y-1 text-[11px] pl-2 text-gray-700">
                                      <li>Click <strong>⚡ Get Vercel / HTML Embed Code</strong> above and click <strong>Copy Code</strong>.</li>
                                      <li>On your computer, create a folder named <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">my-wedding-site</code> and create a file inside it named <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">index.html</code>.</li>
                                      <li>Paste the copied code into <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">index.html</code>.</li>
                                      <li>Ensure the <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">src="..."</code> in the iframe points to your deployed live platform address (e.g., <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-emerald-800">https://vivahaluxe.com/invite/{slugInput}</code>).</li>
                                      <li>Deploy to Vercel by running <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">npx vercel</code> or dragging the folder into your Vercel Dashboard!</li>
                                    </ol>
                                  </div>

                                  {/* Troubleshooting & Refused Connection FAQ */}
                                  <div className="space-y-1.5 border-t border-amber-200/60 pt-2 bg-amber-100/50 p-2.5 rounded border border-amber-300/60">
                                    <h5 className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
                                      <span>❓ Troubleshooting &amp; Common Errors</span>
                                    </h5>
                                    <ul className="space-y-1.5 text-[11px] text-amber-900/90 pl-1">
                                      <li>
                                        <strong>"Localhost Refused to Connect" Error:</strong> When testing locally, make sure <code className="bg-white px-1 py-0.5 rounded font-mono font-bold">npm run dev</code> is actively running in your project terminal! If port 3000 is stopped, the iframe cannot connect.
                                      </li>
                                      <li>
                                        <strong>DNS Propagation Delays:</strong> New CNAME/A records take between 5 minutes to 24 hours to propagate globally. Click <strong>Verify DNS</strong> to test live progress anytime.
                                      </li>
                                    </ul>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C]">
                    Celebration Badge / Hero Tagline (Optional)
                  </label>
                  <input
                    type="text"
                    value={heroTagline}
                    onChange={(e) => setHeroTagline(e.target.value)}
                    placeholder="e.g. Imperial Nikah Celebration / The Royal Union (leave blank for theme default)"
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3.5 py-2 text-xs rounded-xs font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C]">
                    Couple Display Names (#hero &amp; Navbar)
                  </label>
                  <textarea
                    rows={2}
                    value={coupleNames}
                    onChange={(e) => setCoupleNames(e.target.value)}
                    placeholder="e.g. SAHAL HAFNEEDH PK &amp; SAHALA P (Hit Enter for custom line breaks!)"
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3.5 py-2 text-xs rounded-xs font-medium resize-y"
                  />
                  <div className="flex items-start gap-2 pt-0.5 bg-[#FAF8F5] p-2.5 rounded-xs border border-[#E8E2D9]/60">
                    <input
                      type="checkbox"
                      id="splitCoupleNames"
                      checked={splitCoupleNames}
                      onChange={(e) => setSplitCoupleNames(e.target.checked)}
                      className="mt-0.5 rounded border-[#E8E2D9] text-emerald-700 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                    />
                    <label htmlFor="splitCoupleNames" className="text-[11px] text-[#55514C] leading-snug cursor-pointer font-medium">
                      <span className="font-bold text-[#3D3A36]">Auto-stack at Ampersand (&amp; on new line)</span> — Automatically formats long names across next lines for responsive mobile &amp; tablet layout without requiring manual Enter breaks.
                    </label>
                  </div>
                  <div className="p-3 bg-[#F6F3EE] rounded-sm border border-[#E4DDD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3A36]">
                        Couple Display Names Font Size
                      </label>
                      <p className="text-[11px] text-[#7A746E]">
                        Resize the hero couple names (16px–120px) or keep Auto responsive sizing.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="range"
                        min={16}
                        max={120}
                        value={coupleNameFontSize ?? 56}
                        onChange={(e) => setCoupleNameFontSize(Number(e.target.value))}
                        className="w-24 sm:w-28 accent-[#2F2C28] cursor-pointer"
                      />
                      <input
                        type="number"
                        min={16}
                        max={120}
                        placeholder="Auto"
                        value={coupleNameFontSize ?? ""}
                        onChange={(e) => {
                          if (e.target.value === "") {
                            setCoupleNameFontSize(null);
                            return;
                          }
                          const val = parseInt(e.target.value, 10);
                          setCoupleNameFontSize(Number.isNaN(val) ? null : Math.min(120, Math.max(16, val)));
                        }}
                        className="w-16 bg-white border border-[#DCD5CB] px-2 py-1 text-xs rounded-xs font-mono text-center"
                      />
                      <span className="text-xs text-[#7A746E]">px</span>
                      {coupleNameFontSize !== null && (
                        <button
                          type="button"
                          onClick={() => setCoupleNameFontSize(null)}
                          className="text-[11px] px-2 py-1 bg-white border border-[#DCD5CB] rounded-xs text-[#55514C] hover:bg-[#FAF8F5] font-medium"
                        >
                          Auto
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1">Bride Lineage Heading</label>
                      <input
                        type="text"
                        value={brideLineageTitle}
                        onChange={(e) => setBrideLineageTitle(e.target.value)}
                        placeholder="The Bride's Lineage"
                        className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3 py-2 text-xs rounded-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1">Bride Family Lineage Details</label>
                      <input
                        type="text"
                        value={brideDetails}
                        onChange={(e) => setBrideDetails(e.target.value)}
                        placeholder="Daughter of..."
                        className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3 py-2 text-xs rounded-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1">Groom Lineage Heading</label>
                      <input
                        type="text"
                        value={groomLineageTitle}
                        onChange={(e) => setGroomLineageTitle(e.target.value)}
                        placeholder="The Groom's Lineage"
                        className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3 py-2 text-xs rounded-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1">Groom Family Lineage Details</label>
                      <input
                        type="text"
                        value={groomDetails}
                        onChange={(e) => setGroomDetails(e.target.value)}
                        placeholder="Son of..."
                        className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3 py-2 text-xs rounded-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-[#F6F3EE] rounded-sm border border-[#E4DDD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3A36]">
                      Bride &amp; Groom Family Font Size (px)
                    </label>
                    <p className="text-[11px] text-[#7A746E]">
                      Controls the text size of the Bride &amp; Groom family details on the invitation page (10px–40px).
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="number"
                      min={10}
                      max={40}
                      value={lineageFontSize}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setLineageFontSize(Number.isNaN(val) ? 14 : Math.min(40, Math.max(10, val)));
                      }}
                      className="w-20 bg-white border border-[#DCD5CB] px-2.5 py-1.5 text-xs rounded-xs font-mono text-center"
                    />
                    <span className="text-xs text-[#7A746E]">px</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-600" />
                      <span>Exact Date/Time (#hero Countdown)</span>
                    </label>
                    <input
                      type="datetime-local"
                      value={weddingDate}
                      onChange={(e) => setWeddingDate(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3 py-2 text-xs rounded-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1">Celebration Dates Display String</label>
                    <input
                      type="text"
                      value={weddingDateDisplay}
                      onChange={(e) => setWeddingDateDisplay(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3 py-2 text-xs rounded-xs"
                    />
                  </div>
                </div>

                <div className="bg-amber-50/70 border border-amber-200/80 p-3.5 rounded-sm">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-amber-900 mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-700" />
                    <span>RSVP Deadline / Cutoff Date (Optional)</span>
                  </label>
                  <p className="text-[11px] text-amber-800/80 mb-2">If set, guests will see a countdown/deadline warning on the RSVP modal. After this date passes, new RSVP submissions are automatically closed.</p>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="datetime-local"
                      value={rsvpDeadline}
                      onChange={(e) => setRsvpDeadline(e.target.value)}
                      className="flex-1 bg-white border border-amber-300 px-3 py-2 text-xs rounded-xs font-mono text-[#22201E]"
                    />
                    {rsvpDeadline && (
                      <button
                        type="button"
                        onClick={() => setRsvpDeadline("")}
                        className="px-3 py-2 bg-amber-200/60 hover:bg-amber-200 text-amber-900 text-xs font-semibold rounded-xs transition-colors whitespace-nowrap"
                      >
                        Clear Deadline
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1">Venues &amp; Palaces Display Name</label>
                  <input
                    type="text"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3.5 py-2.5 text-xs rounded-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Hotels &amp; Accommodations Guide Address</span>
                  </label>
                  <input
                    type="text"
                    value={venueAddress}
                    onChange={(e) => setVenueAddress(e.target.value)}
                    placeholder="e.g. Jaipur, Rajasthan • Recommended Hotels: Taj Rambagh..."
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3.5 py-2.5 text-xs rounded-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1">Google Maps Navigation Link</label>
                  <input
                    type="url"
                    value={mapUrl}
                    onChange={(e) => setMapUrl(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3.5 py-2 text-xs rounded-xs font-mono"
                  />
                </div>

                <div className="p-4 bg-[#F6F3EE] rounded-sm border border-[#E4DDD3] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#3D3A36]">
                        Enable Accommodations Facility Option
                      </label>
                      <p className="text-[11px] text-[#7A746E] mt-0.5">
                        Turn OFF if guests do not require accommodations/hotels (displays only Venue Directions).
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enableAccommodations}
                        onChange={(e) => setEnableAccommodations(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-[#D1C9BE] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2F2C28]"></div>
                    </label>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#55514C] mb-1">
                      Section Heading Title (Editable)
                    </label>
                    <input
                      type="text"
                      value={accommodationsTitle}
                      onChange={(e) => setAccommodationsTitle(e.target.value)}
                      placeholder={enableAccommodations ? "Accommodations & Venue Directions" : "Venue Directions Guide"}
                      className="w-full bg-white border border-[#DCD5CB] px-3 py-2 text-xs rounded-xs font-medium"
                    />
                    <p className="text-[10px] text-[#888178] mt-1">
                      Customize the heading title right above the venue address (`Accommodations & Venue Directions` or `Venue Directions Guide`).
                    </p>
                  </div>
                </div>

                {/* Weather Forecast Display Configuration */}
                <div className="p-4 bg-[#F6F3EE] rounded-sm border border-[#E4DDD3] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#3D3A36]">
                        Display Wedding Weather Forecast
                      </label>
                      <p className="text-[11px] text-[#7A746E] mt-0.5">
                        Show live/seasonal weather outlook &amp; attire advice on the invitation landing page.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enableWeather}
                        onChange={(e) => setEnableWeather(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-[#D1C9BE] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2F2C28]"></div>
                    </label>
                  </div>

                  {enableWeather && (
                    <div>
                      <label className="block text-[11px] font-semibold text-[#55514C] mb-1">
                        Weather Location / City Override (Optional)
                      </label>
                      <input
                        type="text"
                        value={weatherLocation}
                        onChange={(e) => setWeatherLocation(e.target.value)}
                        placeholder={venueAddress || venueName || "e.g. Jaipur, Rajasthan, India"}
                        className="w-full bg-white border border-[#DCD5CB] px-3 py-2 text-xs rounded-xs font-medium"
                      />
                      <p className="text-[10px] text-[#888178] mt-1">
                        Leave blank to automatically use your Venue Name &amp; Address, or enter a specific city for the forecast.
                      </p>
                    </div>
                  )}
                </div>

                {/* Envelope Configuration UI */}
                <div className="p-4 bg-[#F6F3EE] rounded-sm border border-[#E4DDD3] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#3D3A36]">
                        Open Letter & Side Poppers Effect
                      </label>
                      <p className="text-[11px] text-[#7A746E] mt-0.5">
                        Shows a beautiful envelope opening animation with confetti on the guest's first visit.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enableEnvelope}
                        onChange={(e) => setEnableEnvelope(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-[#D1C9BE] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2F2C28]"></div>
                    </label>
                  </div>

                  {enableEnvelope && (
                    <div className="mt-2">
                      <label className="block text-[11px] font-semibold text-[#55514C] mb-1">
                        Envelope Template Design
                      </label>
                      <select
                        value={envelopeTemplate}
                        onChange={(e) => setEnvelopeTemplate(e.target.value as EnvelopeTemplate)}
                        className="w-full bg-white border border-[#DCD5CB] px-3 py-2 text-xs rounded-xs font-medium"
                      >
                        <option value="classic-gold">Classic Gold</option>
                        <option value="midnight-velvet">Midnight Velvet</option>
                        <option value="pearl-white">Pearl White</option>
                        <option value="emerald-green">Emerald Green</option>
                        <option value="hindu-royal">Hindu Royal</option>
                        <option value="christian-royal">Christian Royal</option>
                        <option value="arabic-royal">Arabic Royal</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Love Touch Effects Configuration UI */}
                <div className="p-4 bg-[#F6F3EE] rounded-sm border border-[#E4DDD3] space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#3D3A36]">
                        Love Touch Effects ✨
                      </label>
                      <p className="text-[11px] text-[#7A746E] mt-0.5">
                        Guests see floating emoji poppers when touching, clicking, or dragging on the invitation (pauses during scroll).
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={enableLoveTouch}
                        onChange={(e) => setEnableLoveTouch(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-[#D1C9BE] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2F2C28]"></div>
                    </label>
                  </div>

                  {enableLoveTouch && (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#55514C] mb-1.5">
                          Emoji Style Presets &amp; Custom Emojis
                        </label>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {[
                            { label: "Love ❤️💕✨🌸", value: "❤️,💕,✨,🌸" },
                            { label: "Royal 🥂✨👑💐", value: "🥂,✨,👑,💐" },
                            { label: "Magic 💖🥰🌟🦋", value: "💖,🥰,🌟,🦋" },
                            { label: "Floral 🌹🌺🌷💮", value: "🌹,🌺,🌷,💮" },
                          ].map((preset) => (
                            <button
                              key={preset.value}
                              type="button"
                              onClick={() => setLoveTouchEmojis(preset.value)}
                              className={`px-2.5 py-1 text-[11px] rounded-xs border transition-colors ${
                                loveTouchEmojis === preset.value
                                  ? "bg-[#2F2C28] text-white border-[#2F2C28]"
                                  : "bg-white text-[#3D3A36] border-[#DCD5CB] hover:bg-[#FAF8F5]"
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={loveTouchEmojis}
                          onChange={(e) => setLoveTouchEmojis(e.target.value)}
                          placeholder="❤️,💕,✨,🌸"
                          className="w-full bg-white border border-[#DCD5CB] px-3 py-2 text-xs rounded-xs"
                        />
                        <p className="text-[10px] text-[#888178] mt-1">
                          Separate emojis with commas or spaces.
                        </p>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#55514C] mb-1">
                          Animation Intensity
                        </label>
                        <select
                          value={loveTouchIntensity}
                          onChange={(e) => setLoveTouchIntensity(e.target.value)}
                          className="w-full bg-white border border-[#DCD5CB] px-3 py-2 text-xs rounded-xs font-medium"
                        >
                          <option value="gentle">Gentle (Subtle &amp; Minimal)</option>
                          <option value="medium">Medium (Balanced Romance)</option>
                          <option value="celebration">Celebration (Rich Popper Burst)</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* Before Forever Began — Childhood Photos Section Toggle & Uploader */}
                <div className="p-4 bg-[#F5EFE6]/70 rounded-sm border border-[#E2D6C3] space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#3D3A36]">
                        Before Forever Began (Childhood Photos)
                      </label>
                      <p className="text-[11px] text-[#7A746E] mt-0.5">
                        Vintage Polaroid childhood photo section placed right before Our Story. Fits cleanly on mobile without extra scrolling.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={enableChildhoodPhotos}
                        onChange={(e) => setEnableChildhoodPhotos(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-[#D1C9BE] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2F2C28]"></div>
                    </label>
                  </div>

                  {enableChildhoodPhotos && (
                    <div className="space-y-3 pt-2 border-t border-[#E2D6C3]/80">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#6E6359] mb-1">
                            Section Heading
                          </label>
                          <input
                            type="text"
                            value={childhoodTitle}
                            onChange={(e) => setChildhoodTitle(e.target.value)}
                            placeholder="Before Forever Began"
                            className="w-full bg-white border border-[#DCD5CB] px-3 py-1.5 text-xs rounded-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#6E6359] mb-1">
                            Handwritten Caption
                          </label>
                          <input
                            type="text"
                            value={childhoodCaption}
                            onChange={(e) => setChildhoodCaption(e.target.value)}
                            placeholder="Little did we know..."
                            className="w-full bg-white border border-[#DCD5CB] px-3 py-1.5 text-xs rounded-xs"
                          />
                        </div>
                      </div>

                      {/* Upload Multiple Photos or Collage */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#55514C]">
                            Polaroid Photos ({childhoodPhotos.length})
                          </span>
                          <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2F2C28] text-white text-[11px] font-semibold rounded-xs hover:bg-[#1E1C1A] transition-colors">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Photo(s) / Collage</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={handleChildhoodPhotosUpload}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {/* Optional Paste URL */}
                        <div className="flex gap-2">
                          <input
                            type="url"
                            value={childhoodPhotoUrlInput}
                            onChange={(e) => setChildhoodPhotoUrlInput(e.target.value)}
                            placeholder="Or paste image URL..."
                            className="flex-1 bg-white border border-[#DCD5CB] px-2.5 py-1.5 text-xs rounded-xs"
                          />
                          <button
                            type="button"
                            onClick={handleAddChildhoodPhotoUrl}
                            className="px-3 py-1.5 bg-white border border-[#DCD5CB] text-xs font-semibold text-[#3D3A36] rounded-xs hover:bg-[#FAF8F5]"
                          >
                            Add URL
                          </button>
                        </div>

                        {childhoodPhotos.length === 0 ? (
                          <p className="text-[11px] text-[#888178] italic">
                            Upload your 3×3 childhood collage or add multiple individual childhood photos (auto-arranged in a mobile-friendly Polaroid grid).
                          </p>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                            {childhoodPhotos.map((item, idx) => (
                              <div
                                key={`${item.url}-${idx}`}
                                className="relative bg-white border border-[#E2D6C3] p-1.5 pb-2 rounded-xs shadow-2xs space-y-1.5"
                              >
                                <button
                                  type="button"
                                  onClick={() => handleDeleteChildhoodPhoto(idx, item.url)}
                                  title="Remove photo"
                                  className="absolute top-1 right-1 z-10 w-5 h-5 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center hover:bg-red-600"
                                >
                                  ✕
                                </button>
                                <div className="aspect-square w-full overflow-hidden bg-[#EAE1D3] rounded-[1px]">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={item.url}
                                    alt={item.caption || `Childhood ${idx + 1}`}
                                    className="w-full h-full object-cover sepia-[0.15]"
                                  />
                                </div>
                                <input
                                  type="text"
                                  value={item.caption || ""}
                                  onChange={(e) => handleUpdateChildhoodCaption(idx, e.target.value)}
                                  placeholder="Label (e.g. Bride, Age 5)"
                                  className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-1.5 py-1 text-[10px] rounded-[1px] text-center"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4 bg-[#FAF8F5] p-4 rounded-xs border border-[#E8E2D9]">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#9E8B73]" />
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#55514C]">
                      Our Story — Works for Love & Arranged Marriages
                    </label>
                  </div>
                  <p className="text-[11px] text-[#888178] leading-relaxed">
                    All fields are optional. Fill only what applies. Neutral headings work for both love and arranged marriages.
                  </p>

                  {/* Opening Quote */}
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#888178] mb-1">
                      Opening Quote <span className="text-[#C4B7A6] normal-case font-normal">(displayed as main quote)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={storyData.quote}
                      onChange={(e) => setStoryData({ ...storyData, quote: e.target.value })}
                      placeholder="e.g. Every love story is beautiful, but ours is my favorite."
                      className="w-full bg-white border border-[#E8E2D9] px-3.5 py-2.5 text-xs rounded-xs resize-none focus:outline-none focus:border-[#9E8B73]"
                    />
                    {/* Quick quote picker */}
                    <div className="mt-2 space-y-1">
                      <p className="text-[10px] text-[#888178] uppercase tracking-wider font-semibold">Or pick a quote:</p>
                      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                        {STORY_QUOTES.map((q, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setStoryData({ ...storyData, quote: q })}
                            className={`text-[10px] px-2 py-1 rounded border transition-all text-left leading-relaxed ${
                              storyData.quote === q
                                ? "bg-[#22201E] text-white border-[#22201E]"
                                : "bg-white text-[#55514C] border-[#E8E2D9] hover:border-[#9E8B73]"
                            }`}
                          >
                            {q.length > 60 ? q.slice(0, 60) + "…" : q}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* How We Met */}
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#888178] mb-1">
                      How We Met
                      <span className="text-[#C4B7A6] normal-case font-normal ml-1">
                        (love marriage: friendship/college · arranged: families introduced us)
                      </span>
                    </label>
                    <textarea
                      rows={2}
                      value={storyData.howWeMet}
                      onChange={(e) => setStoryData({ ...storyData, howWeMet: e.target.value })}
                      placeholder="e.g. Our families introduced us, and with every conversation, we discovered a beautiful connection."
                      className="w-full bg-white border border-[#E8E2D9] px-3.5 py-2.5 text-xs rounded-xs resize-none focus:outline-none focus:border-[#9E8B73]"
                    />
                  </div>

                  {/* First Impression */}
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#888178] mb-1">
                      The First Impression
                    </label>
                    <textarea
                      rows={2}
                      value={storyData.firstImpression}
                      onChange={(e) => setStoryData({ ...storyData, firstImpression: e.target.value })}
                      placeholder="e.g. What was your first thought about each other?"
                      className="w-full bg-white border border-[#E8E2D9] px-3.5 py-2.5 text-xs rounded-xs resize-none focus:outline-none focus:border-[#9E8B73]"
                    />
                  </div>

                  {/* Our Journey Together */}
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#888178] mb-1">
                      Our Journey Together
                    </label>
                    <textarea
                      rows={2}
                      value={storyData.ourJourney}
                      onChange={(e) => setStoryData({ ...storyData, ourJourney: e.target.value })}
                      placeholder="e.g. Share memorable moments, milestones, and experiences."
                      className="w-full bg-white border border-[#E8E2D9] px-3.5 py-2.5 text-xs rounded-xs resize-none focus:outline-none focus:border-[#9E8B73]"
                    />
                  </div>

                  {/* The Special Moment */}
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#888178] mb-1">
                      The Special Moment
                      <span className="text-[#C4B7A6] normal-case font-normal ml-1">
                        (proposal, engagement, or the moment you decided to spend your lives together)
                      </span>
                    </label>
                    <textarea
                      rows={2}
                      value={storyData.specialMoment}
                      onChange={(e) => setStoryData({ ...storyData, specialMoment: e.target.value })}
                      placeholder="e.g. The moment our families met, we knew this was the beginning of something beautiful."
                      className="w-full bg-white border border-[#E8E2D9] px-3.5 py-2.5 text-xs rounded-xs resize-none focus:outline-none focus:border-[#9E8B73]"
                    />
                  </div>

                  {/* Things We Love About Each Other */}
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#888178] mb-1.5">
                      Things We Love About Each Other
                      <span className="text-[#C4B7A6] normal-case font-normal ml-1">(one trait per line)</span>
                    </label>
                    <div className="space-y-1.5">
                      {storyData.thingsWeLove.map((trait, i) => (
                        <div key={i} className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={trait}
                            onChange={(e) => {
                              const updated = [...storyData.thingsWeLove];
                              updated[i] = e.target.value;
                              setStoryData({ ...storyData, thingsWeLove: updated });
                            }}
                            placeholder={`e.g. Kindness`}
                            className="flex-1 bg-white border border-[#E8E2D9] px-3 py-1.5 text-xs rounded-xs focus:outline-none focus:border-[#9E8B73]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = storyData.thingsWeLove.filter((_, idx) => idx !== i);
                              setStoryData({ ...storyData, thingsWeLove: updated });
                            }}
                            className="text-red-400 hover:text-red-600 text-xs font-bold px-1"
                          >✕</button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => setStoryData({ ...storyData, thingsWeLove: [...storyData.thingsWeLove, ""] })}
                        className="text-[10px] text-[#9E8B73] hover:text-[#55514C] font-bold uppercase tracking-wider mt-1"
                      >
                        + Add trait
                      </button>
                    </div>
                  </div>

                  {/* Our Promise */}
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#888178] mb-1">
                      Our Promise / Closing Message
                    </label>
                    <textarea
                      rows={2}
                      value={storyData.ourPromise}
                      onChange={(e) => setStoryData({ ...storyData, ourPromise: e.target.value })}
                      placeholder="e.g. Together, we promise to support, respect, and cherish each other through every season of life."
                      className="w-full bg-white border border-[#E8E2D9] px-3.5 py-2.5 text-xs rounded-xs resize-none focus:outline-none focus:border-[#9E8B73]"
                    />
                  </div>

                  {/* With Regards */}
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#888178] mb-1">
                      With Regards
                      <span className="text-[#C4B7A6] normal-case font-normal ml-1">
                        (closing note from the couple/families — leave blank to hide)
                      </span>
                    </label>
                    <textarea
                      rows={3}
                      value={storyData.withRegards}
                      onChange={(e) => setStoryData({ ...storyData, withRegards: e.target.value })}
                      placeholder={`e.g. With love and blessings,\nRahul & Anjali\nwith the Sharma & Mehta families`}
                      className="w-full bg-white border border-[#E8E2D9] px-3.5 py-2.5 text-xs rounded-xs resize-none focus:outline-none focus:border-[#9E8B73]"
                    />
                  </div>
                </div>

                <div className="space-y-3 bg-[#FAF8F5] p-4 rounded-xs border border-[#E8E2D9]">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C]">
                      Milestones of Togetherness (Love Story Timeline)
                    </label>
                    <button
                      type="button"
                      onClick={() => setTimelineList([...timelineList, { date: "New Date", title: "New Milestone", desc: "Description here..." }])}
                      className="text-[10px] bg-[#22201E] text-white px-2 py-1 rounded font-bold uppercase tracking-wider hover:bg-[#3A3632]"
                    >
                      + Add Milestone
                    </button>
                  </div>
                  
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {timelineList.map((item, idx) => (
                      <div key={idx} className="p-3 bg-white border border-[#E8E2D9] rounded-xs space-y-2 relative">
                        <button
                          type="button"
                          onClick={() => setTimelineList(timelineList.filter((_, i) => i !== idx))}
                          className="absolute top-2 right-2 text-xs text-red-600 hover:text-red-800 font-bold"
                          title="Delete Milestone"
                        >
                          ✕
                        </button>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-semibold text-[#888178] uppercase mb-0.5">Date / Month</label>
                            <input
                              type="text"
                              value={item.date}
                              onChange={(e) => {
                                const newList = [...timelineList];
                                newList[idx].date = e.target.value;
                                setTimelineList(newList);
                              }}
                              placeholder="e.g. June 2023"
                              className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-2 py-1 text-xs rounded-xs font-medium"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-[#888178] uppercase mb-0.5">Milestone Title</label>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) => {
                                const newList = [...timelineList];
                                newList[idx].title = e.target.value;
                                setTimelineList(newList);
                              }}
                              placeholder="e.g. First Glance"
                              className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-2 py-1 text-xs rounded-xs font-medium"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-[#888178] uppercase mb-0.5">Brief Description</label>
                          <textarea
                            rows={1}
                            value={item.desc}
                            onChange={(e) => {
                              const newList = [...timelineList];
                              newList[idx].desc = e.target.value;
                              setTimelineList(newList);
                            }}
                            placeholder="Tell the story..."
                            className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-2 py-1 text-xs rounded-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 bg-[#FAF8F5] p-4 rounded-xs border border-[#E8E2D9]">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C]">
                      Celebration Itinerary (Wedding Events Scheduler)
                    </label>
                    <button
                      type="button"
                      onClick={() => setEventsList([...eventsList, { name: "New Event", time: "Event Time", venue: "Event Venue", desc: "Brief description..." }])}
                      className="text-[10px] bg-[#22201E] text-white px-2 py-1 rounded font-bold uppercase tracking-wider hover:bg-[#3A3632]"
                    >
                      + Add Event
                    </button>
                  </div>
                  
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {eventsList.map((evt, idx) => (
                      <div key={idx} className="p-3 bg-white border border-[#E8E2D9] rounded-xs space-y-2 relative">
                        <button
                          type="button"
                          onClick={() => setEventsList(eventsList.filter((_, i) => i !== idx))}
                          className="absolute top-2 right-2 text-xs text-red-600 hover:text-red-800 font-bold"
                          title="Delete Event"
                        >
                          ✕
                        </button>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-semibold text-[#888178] uppercase mb-0.5">Event Name</label>
                            <input
                              type="text"
                              value={evt.name}
                              onChange={(e) => {
                                const newList = [...eventsList];
                                newList[idx].name = e.target.value;
                                setEventsList(newList);
                              }}
                              placeholder="e.g. Muhurtham Ceremony"
                              className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-2 py-1 text-xs rounded-xs font-medium"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-[#888178] uppercase mb-0.5">Event Date / Time</label>
                            <input
                              type="text"
                              value={evt.time}
                              onChange={(e) => {
                                const newList = [...eventsList];
                                newList[idx].time = e.target.value;
                                setEventsList(newList);
                              }}
                              placeholder="e.g. Nov 21, 9:30 AM"
                              className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-2 py-1 text-xs rounded-xs font-medium"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          <div>
                            <label className="block text-[10px] font-semibold text-[#888178] uppercase mb-0.5">Specific Event Venue</label>
                            <input
                              type="text"
                              value={evt.venue}
                              onChange={(e) => {
                                const newList = [...eventsList];
                                newList[idx].venue = e.target.value;
                                setEventsList(newList);
                              }}
                              placeholder="e.g. Main Hall, Tamarind Tree"
                              className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-2 py-1 text-xs rounded-xs font-medium"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-[#888178] uppercase mb-0.5">Brief Description (Optional)</label>
                            <textarea
                              rows={1}
                              value={evt.desc || ""}
                              onChange={(e) => {
                                const newList = [...eventsList];
                                newList[idx].desc = e.target.value;
                                setEventsList(newList);
                              }}
                              placeholder="e.g. Join us for traditional lunch after rites."
                              className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-2 py-1 text-xs rounded-xs"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 bg-[#FAF8F5] p-4 rounded-xs border border-[#E8E2D9]">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C]">
                      Frequently Asked Questions (FAQ) &amp; Accommodations
                    </label>
                    <button
                      type="button"
                      onClick={() => setFaqList([...faqList, { q: "New Question?", a: "Answer here..." }])}
                      className="text-[10px] bg-[#22201E] text-white px-2 py-1 rounded font-bold uppercase tracking-wider hover:bg-[#3A3632]"
                    >
                      + Add FAQ
                    </button>
                  </div>
                  
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {faqList.map((faq, idx) => (
                      <div key={idx} className="p-3 bg-white border border-[#E8E2D9] rounded-xs space-y-2 relative">
                        <button
                          type="button"
                          onClick={() => setFaqList(faqList.filter((_, i) => i !== idx))}
                          className="absolute top-2 right-2 text-xs text-red-600 hover:text-red-800 font-bold"
                          title="Delete FAQ"
                        >
                          ✕
                        </button>
                        <div>
                          <label className="block text-[10px] font-semibold text-[#888178] uppercase mb-0.5">Question (Q)</label>
                          <input
                            type="text"
                            value={faq.q}
                            onChange={(e) => {
                              const newList = [...faqList];
                              newList[idx].q = e.target.value;
                              setFaqList(newList);
                            }}
                            placeholder="e.g. What is the dress code?"
                            className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-2 py-1 text-xs rounded-xs font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-[#888178] uppercase mb-0.5">Answer (A)</label>
                          <textarea
                            rows={2}
                            value={faq.a}
                            onChange={(e) => {
                              const newList = [...faqList];
                              newList[idx].a = e.target.value;
                              setFaqList(newList);
                            }}
                            placeholder="Provide answer details..."
                            className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-2 py-1 text-xs rounded-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <FontSelector
                    currentFontId={inviteFontStyle}
                    onSelectFont={handleSelectFont}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-2">
                    Select Landing Page Theme Palette (12 Luxury Options)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {INVITE_THEMES.map((th) => (
                      <button
                        key={th.key}
                        type="button"
                        onClick={() => handleSelectTheme(th.key)}
                        className={`p-2.5 rounded-xs border text-center text-xs font-medium transition-all ${
                          inviteTheme === th.key ? `${th.bgClass} ${th.textClass} ${th.borderClass} font-bold ring-2 ring-current` : "bg-white border-[#E8E2D9] text-[#66625D]"
                        }`}
                      >
                        {th.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button type="submit" className="flex-1 bg-[#22201E] text-white py-3.5 rounded-xs text-xs uppercase tracking-widest font-bold">
                    Save Landing Page Settings
                  </button>
                  <button type="button" onClick={handleSendWhatsAppCard} className="bg-[#25D366] text-white px-6 py-3.5 rounded-xs text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2">
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>Share on WhatsApp</span>
                  </button>
                </div>
              </form>

              {/* Danger Zone */}
              {!isDemoUser && (
                <div className="mt-8 pt-6 border-t border-red-200 space-y-4">
                  <div className="flex items-center gap-2 text-red-700">
                    <Trash2 className="w-5 h-5" />
                    <h3 className="font-serif text-lg font-bold">Danger Zone</h3>
                  </div>
                  <p className="text-xs text-red-600 leading-relaxed">
                    Completely delete your VivahaLuxe account and remove all of your wedding portals, RSVP lists, timeline milestones, timelines itinerary scheduler, custom configurations, and photos. This action is irreversible and all your data will be permanently wiped from our systems.
                  </p>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    className="bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-xs text-xs font-bold uppercase tracking-wider transition-colors shadow-xs"
                  >
                    Delete Account Permanently
                  </button>
                </div>
              )}
            </div>

            {/* Live Preview Card (Iframe) */}
            <div className="lg:col-span-5 flex flex-col h-[700px] border border-[#E8E2D9] rounded-sm overflow-hidden shadow-sm bg-white">
              <div className="w-full bg-[#FAF8F5] border-b border-[#E8E2D9] p-3 flex justify-between items-center">
                <span className="text-xs uppercase tracking-widest font-semibold text-[#888178]">
                  Live Website Preview ({currentThemeObj.name})
                </span>
                <Link
                  href={`/invite/${slugInput}?fontStyle=${inviteFontStyle}&enableAccommodations=${enableAccommodations}&accommodationsTitle=${encodeURIComponent(accommodationsTitle || "")}&enableWeather=${enableWeather}&weatherLocation=${encodeURIComponent(weatherLocation || "")}&brideLineageTitle=${encodeURIComponent(brideLineageTitle || "")}&groomLineageTitle=${encodeURIComponent(groomLineageTitle || "")}&lineageFontSize=${lineageFontSize}&splitCoupleNames=${splitCoupleNames}&coupleNameFontSize=${coupleNameFontSize ?? ""}&heroTagline=${encodeURIComponent(heroTagline || "")}&envelope=${enableEnvelope}&envelopeTemplate=${envelopeTemplate}&enableLoveTouch=${enableLoveTouch}&loveTouchEmojis=${encodeURIComponent(loveTouchEmojis || "")}&loveTouchIntensity=${loveTouchIntensity}&enableChildhoodPhotos=${enableChildhoodPhotos}&childhoodTitle=${encodeURIComponent(childhoodTitle || "")}&childhoodCaption=${encodeURIComponent(childhoodCaption || "")}`}
                  target="_blank"
                  className="text-xs text-emerald-700 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>Open in New Tab</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="flex-1 bg-gray-100 relative">
                <iframe
                  src={`/invite/${slugInput}?fontStyle=${inviteFontStyle}&enableAccommodations=${enableAccommodations}&accommodationsTitle=${encodeURIComponent(accommodationsTitle || "")}&enableWeather=${enableWeather}&weatherLocation=${encodeURIComponent(weatherLocation || "")}&brideLineageTitle=${encodeURIComponent(brideLineageTitle || "")}&groomLineageTitle=${encodeURIComponent(groomLineageTitle || "")}&lineageFontSize=${lineageFontSize}&splitCoupleNames=${splitCoupleNames}&coupleNameFontSize=${coupleNameFontSize ?? ""}&heroTagline=${encodeURIComponent(heroTagline || "")}&envelope=${enableEnvelope}&envelopeTemplate=${envelopeTemplate}&enableLoveTouch=${enableLoveTouch}&loveTouchEmojis=${encodeURIComponent(loveTouchEmojis || "")}&loveTouchIntensity=${loveTouchIntensity}&enableChildhoodPhotos=${enableChildhoodPhotos}&childhoodTitle=${encodeURIComponent(childhoodTitle || "")}&childhoodCaption=${encodeURIComponent(childhoodCaption || "")}`}
                  className="w-full h-full border-none"
                  title="Live Landing Page Preview"
                  key={`${slugInput}-${inviteTheme}-${inviteFontStyle}-${enableAccommodations}-${enableWeather}-${lineageFontSize}-${coupleNameFontSize ?? "auto"}-${heroTagline}-${enableLoveTouch}-${loveTouchIntensity}-${enableChildhoodPhotos}-${splitCoupleNames}-${previewKey}`}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Hero Video & Music Studio with Device Upload */}
        {activeTab === "hero" && (
          <div className="bg-white border border-[#E8E2D9] p-6 sm:p-8 rounded-sm shadow-2xs max-w-3xl space-y-8">
            <div>
              <h2 className="font-serif text-2xl">Hero Background &amp; Audio Studio</h2>
              <p className="text-xs text-[#66625D] mt-1">Upload video, photo, or background music directly from your device storage.</p>
            </div>

            {/* Device File Upload Boxes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Box 1: Video / Image Upload */}
              <div className="p-6 bg-emerald-50 border-2 border-dashed border-emerald-300 rounded-sm text-center space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <Upload className="w-7 h-7 text-emerald-700 mx-auto" />
                  <h3 className="font-bold text-xs text-emerald-900 uppercase tracking-wider">Hero Visual Background</h3>
                  <p className="text-[11px] text-emerald-700">Upload MP4 Video Loop or High-Res Image (JPG, PNG)</p>
                </div>
                <label className="inline-block bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2 rounded-xs text-[11px] font-bold uppercase tracking-widest cursor-pointer shadow-md transition-all">
                  <span>Upload Video / Photo</span>
                  <input type="file" accept="image/*,video/*" onChange={handleHeroFileUpload} className="hidden" />
                </label>
              </div>

              {/* Box 2: Audio MP3 Upload */}
              <div className="p-6 bg-amber-50 border-2 border-dashed border-amber-300 rounded-sm text-center space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <Music className="w-7 h-7 text-amber-700 mx-auto" />
                  <h3 className="font-bold text-xs text-amber-900 uppercase tracking-wider">Background Music Track</h3>
                  <p className="text-[11px] text-amber-700">Upload MP3 / WAV Audio file for floating music player</p>
                </div>
                <label className="inline-block bg-amber-700 hover:bg-amber-600 text-white px-4 py-2 rounded-xs text-[11px] font-bold uppercase tracking-widest cursor-pointer shadow-md transition-all">
                  <span>Upload MP3 Audio Track</span>
                  <input type="file" accept="audio/*,.mp3,.wav,.m4a" onChange={handleAudioFileUpload} className="hidden" />
                </label>
              </div>
            </div>

            <form onSubmit={handleSaveInvitation} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C]">Active Display Mode</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setHeroBgType("image")}
                    className={`flex-1 py-3 px-4 border rounded-xs text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 ${
                      heroBgType === "image" ? "bg-[#22201E] text-white border-[#22201E]" : "bg-[#FAF8F5] border-[#E8E2D9] text-[#66625D]"
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Static Luxury Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroBgType("video")}
                    className={`flex-1 py-3 px-4 border rounded-xs text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 ${
                      heroBgType === "video" ? "bg-amber-600 text-white border-amber-600" : "bg-[#FAF8F5] border-[#E8E2D9] text-[#66625D]"
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    <span>Cinematic MP4 Video</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {/* Hero Visual Preview */}
                <div className="p-4 bg-[#FAF8F5] border border-[#E8E2D9] rounded-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#22201E] flex items-center gap-1.5">
                      {heroBgType === "video" ? <Video className="w-4 h-4 text-amber-600" /> : <ImageIcon className="w-4 h-4 text-emerald-600" />}
                      <span>Live Hero Visual Preview ({heroBgType.toUpperCase()})</span>
                    </label>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-mono uppercase font-bold">Active Studio Preview</span>
                  </div>
                  <div className="relative w-full h-48 sm:h-56 bg-black rounded-xs overflow-hidden border border-black/20 shadow-inner flex items-center justify-center">
                    {heroBgType === "video" ? (
                      heroBgUrl ? (
                        <video
                          key={heroBgUrl}
                          src={heroBgUrl}
                          controls
                          autoPlay
                          loop
                          muted
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-white/40 text-xs">No video URL set</div>
                      )
                    ) : (
                      heroBgUrl ? (
                        <img
                          src={heroBgUrl}
                          alt="Hero Background Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-white/40 text-xs">No image URL set</div>
                      )
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#55514C] mb-1">
                      Hero Media URL / Data Blob
                    </label>
                    <input
                      type="text"
                      value={heroBgUrl}
                      onChange={(e) => setHeroBgUrl(e.target.value)}
                      placeholder="Direct URL or auto-filled from Device upload above"
                      className="w-full bg-white border border-[#E8E2D9] px-3 py-2 text-xs rounded-xs font-mono"
                    />
                  </div>
                </div>

                {/* Background Audio Preview */}
                <div className="p-4 bg-[#FAF8F5] border border-[#E8E2D9] rounded-sm space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#22201E] flex items-center gap-1.5">
                        <Music className="w-4 h-4 text-amber-600" />
                        <span>Live Soundtrack Preview Player</span>
                      </label>
                      <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-mono uppercase font-bold">MP3 Audio Test</span>
                    </div>
                    {musicUrl ? (
                      <div className="p-4 bg-white border border-[#E8E2D9] rounded-xs shadow-xs space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <p className="text-xs text-[#66625D] flex-1">
                            Test your celebration background music. When guests open your invitation portal, a floating player will play this track.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setMusicUrl("");
                              toast.success("Background music removed! Click 'Save Hero & Audio Settings' below to save.");
                            }}
                            className="shrink-0 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-xs text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove Background Music
                          </button>
                        </div>
                        <audio
                          key={musicUrl || "no-track"}
                          src={getPlayableMediaUrl(musicUrl) || undefined}
                          controls
                          preload="auto"
                          className="w-full"
                        />
                      </div>
                    ) : (
                      <div className="p-6 bg-white border border-dashed border-[#D5CFC7] rounded-xs text-center space-y-2">
                        <p className="text-xs font-semibold text-[#66625D]">No Background Music Currently Added</p>
                        <p className="text-[11px] text-[#88837C]">Select a built-in library track below or upload an MP3 to add background music to your wedding portal.</p>
                      </div>
                    )}
                  </div>
                  <div className="pt-2 space-y-2">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#55514C] mb-1">
                        Select from Built-in Music Library (/public/music)
                      </label>
                      <select
                        value={musicUrl}
                        onChange={(e) => {
                          setMusicUrl(e.target.value);
                          if (e.target.value) {
                            toast.success(`Selected audio track from library!`);
                          } else {
                            toast.info(`Removed background music selection.`);
                          }
                        }}
                        className="w-full bg-white border border-[#E8E2D9] px-3 py-2 text-xs rounded-xs font-semibold"
                      >
                        <option value="">-- No Background Music / Remove --</option>
                        {BUILTIN_MUSIC_TRACKS.map((t, idx) => (
                          <option key={idx} value={t.url}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#55514C] mb-1">
                        Or Custom Audio Track URL / Uploaded Blob
                      </label>
                      <input
                        type="text"
                        value={musicUrl}
                        onChange={(e) => setMusicUrl(e.target.value)}
                        placeholder="Direct URL or auto-filled from Device MP3 upload above"
                        className="w-full bg-white border border-[#E8E2D9] px-3 py-2 text-xs rounded-xs font-mono"
                      />
                    </div>

                    {/* Song Auto-Play ON / OFF Toggle */}
                    <div className="p-3.5 bg-white border border-[#E8E2D9] rounded-xs flex items-center justify-between gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3D3A36]">
                          Song Auto-Play (ON / OFF)
                        </label>
                        <p className="text-[11px] text-[#7A746E] mt-0.5">
                          Automatically start playing the background song when guests open or tap the invitation.
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={enableMusicAutoplay}
                          onChange={(e) => setEnableMusicAutoplay(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-[#D1C9BE] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2F2C28]"></div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full sm:w-auto bg-[#22201E] hover:bg-black text-white px-8 py-3.5 rounded-xs text-xs uppercase tracking-widest font-bold shadow-md transition-all">
                Save Hero &amp; Audio Settings
              </button>
            </form>
          </div>
        )}

        {/* Tab 3: Photos Uploader with Device Upload */}
        {activeTab === "photos" && (
          <div className="space-y-8 bg-white border border-[#E8E2D9] p-6 sm:p-8 rounded-sm shadow-2xs">
            <div>
              <h2 className="font-serif text-2xl">Masonry Gallery Manager</h2>
              <p className="text-xs text-[#66625D] mt-1">Upload memories directly from your device or add via URL.</p>
            </div>

            {/* Device Uploader box */}
            <div className="p-6 bg-[#FAF8F5] border-2 border-dashed border-[#C4B7A6] rounded-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Upload className="w-8 h-8 text-[#D4AF37]" />
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider">Upload Photo from Device</h3>
                  <p className="text-xs text-[#66625D]">Select category below before choosing file</p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <select
                  value={photoCategoryInput}
                  onChange={(e) => setPhotoCategoryInput(e.target.value)}
                  className="bg-white border border-[#E8E2D9] px-3 py-2 text-xs rounded-xs font-semibold uppercase"
                >
                  <option value="ceremony">Ceremony</option>
                  <option value="reception">Reception</option>
                  <option value="engagement">Engagement</option>
                  <option value="portraits">Portraits</option>
                </select>

                <label className="bg-[#22201E] hover:bg-[#3A3632] text-white px-5 py-2.5 rounded-xs text-xs font-bold uppercase tracking-widest cursor-pointer whitespace-nowrap">
                  <span>Pick Image File</span>
                  <input type="file" accept="image/*" onChange={handleGalleryFileUpload} className="hidden" />
                </label>
              </div>
            </div>

            {/* URL Form fallback */}
            <form onSubmit={handleAddPhoto} className="flex flex-col sm:flex-row gap-3 max-w-2xl pt-2">
              <input
                type="url"
                required
                placeholder="Or paste external Image URL https://..."
                value={photoSrcInput}
                onChange={(e) => setPhotoSrcInput(e.target.value)}
                className="flex-1 bg-white border border-[#E8E2D9] px-4 py-2.5 text-xs rounded-xs"
              />
              <input
                type="text"
                placeholder="Caption..."
                value={photoCaptionInput}
                onChange={(e) => setPhotoCaptionInput(e.target.value)}
                className="w-full sm:w-36 bg-white border border-[#E8E2D9] px-3 py-2.5 text-xs rounded-xs"
              />
              <button type="submit" className="bg-[#D4AF37] text-black px-6 py-2.5 rounded-xs text-xs font-bold uppercase tracking-widest">
                Add URL
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E8E2D9]">
              {photosList.length === 0 ? (
                <div className="col-span-1 sm:col-span-3 py-16 flex flex-col items-center justify-center text-center space-y-3 text-[#C4B7A6]">
                  <ImageIcon className="w-10 h-10 opacity-30" />
                  <p className="text-sm font-serif">No photos yet</p>
                  <p className="text-xs opacity-70">Upload from your device or add via URL above.<br/>Gallery will be hidden on the invite page until you add photos.</p>
                </div>
              ) : (
                photosList.map((p) => (
                  <div key={p.id} className="relative aspect-4/3 rounded-xs overflow-hidden border border-[#E8E2D9] group">
                    {p.src ? (
                      <Image src={p.src} alt="Moment" fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full bg-[#E8E2D9] flex items-center justify-center text-xs text-[#888178]">No image</div>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3 text-white">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleDeletePhoto(p.id, p.src)}
                          className="p-1 bg-red-600/80 hover:bg-red-700 text-white rounded-full text-xs font-bold transition-all shadow-md leading-none w-5 h-5 flex items-center justify-center"
                          title="Delete Photo"
                        >
                          ✕
                        </button>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-widest text-amber-300 font-bold">{p.category}</span>
                        <p className="font-serif text-xs leading-tight">{p.caption}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Personalize & Send Invitation Studio */}
        {activeTab === "card" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
            {/* Left Customizer Form */}
            <div className="lg:col-span-6 bg-white border border-[#E8E2D9] p-5 sm:p-8 rounded-sm shadow-2xs space-y-6">
              <div>
                <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold uppercase tracking-wider mb-1">
                  <MessageCircle className="w-4 h-4" />
                  <span>Personalize &amp; Send Invitation Studio</span>
                </div>
                <h2 className="font-serif text-xl sm:text-2xl text-[#22201E]">Send via WhatsApp &amp; SMTP Mail</h2>
                <p className="text-xs text-[#55514C] mt-1 leading-relaxed">
                  Generates a dedicated standalone invitation card URL (`/invite/{slugInput}?guest=...`) for each guest!
                </p>
              </div>

              <div className="space-y-4">
                <div className="bg-[#FAF8F5] p-3 rounded-xs border border-[#E8E2D9]">
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#55514C] mb-1">
                    <Globe className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Vercel / Live Public Domain URL</span>
                  </label>
                  <input
                    type="url"
                    value={customDomain}
                    onChange={(e) => setCustomDomain(e.target.value)}
                    placeholder="https://your-wedding.vercel.app"
                    className="w-full bg-white border border-[#E8E2D9] px-3 py-2 text-xs rounded-xs focus:outline-hidden focus:border-[#22201E] font-mono text-emerald-800"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#55514C] mb-1.5">
                    Guest Name / Family Name
                  </label>
                  <input
                    type="text"
                    value={guestNameInput}
                    onChange={(e) => setGuestNameInput(e.target.value)}
                    placeholder="e.g. Sri Rajesh Sharma & Family"
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3.5 py-2.5 text-xs rounded-xs focus:outline-hidden focus:border-[#22201E] font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#55514C]">
                        Guest WhatsApp Mobile
                      </label>
                      {waStatus === "CONNECTED" && (
                        <button
                          type="button"
                          onClick={() => {
                            setWaPickerMode("single-guest");
                            setWaContactsSearch("");
                            setWaContactsDialogOpen(true);
                            if (waContactsList.length === 0) {
                              fetchWaContacts();
                            }
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-xs transition-colors"
                        >
                          <Search className="w-3 h-3" />
                          <span>Search WA</span>
                        </button>
                      )}
                    </div>
                    <input
                      type="tel"
                      value={guestPhoneInput}
                      onChange={(e) => setGuestPhoneInput(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3 py-2.5 text-xs rounded-xs focus:outline-hidden focus:border-[#22201E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#55514C] mb-1.5">
                      Guest Email Address (For Mail)
                    </label>
                    <input
                      type="email"
                      value={guestEmailInput}
                      onChange={(e) => setGuestEmailInput(e.target.value)}
                      placeholder="guest@domain.com"
                      className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3 py-2.5 text-xs rounded-xs focus:outline-hidden focus:border-[#22201E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#55514C] mb-1.5">
                    Personalized Invitation Note
                  </label>
                  <textarea
                    rows={3}
                    value={inviteNoteInput}
                    onChange={(e) => setInviteNoteInput(e.target.value)}
                    placeholder="Optional personal note (leave empty for shortest link)"
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] p-3.5 text-xs rounded-xs focus:outline-hidden focus:border-[#22201E] leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#55514C] mb-2">
                    Visual Card Theme Style
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-48 overflow-y-auto p-1">
                    {INVITE_THEMES.map((th) => {
                      const isSelected = cardTheme === th.key;
                      return (
                        <button
                          key={th.key}
                          type="button"
                          onClick={() => setCardTheme(th.key)}
                          className={`p-2.5 rounded-xs border text-center text-xs font-medium transition-all flex flex-col items-center justify-center gap-1 ${
                            isSelected
                              ? `${th.bgClass} ${th.borderClass} ${th.textClass} shadow-md ring-2 ring-current font-semibold scale-[1.02]`
                              : "bg-white border-[#E8E2D9] text-[#66625D] hover:border-[#C4B7A6]"
                          }`}
                        >
                          <span className="truncate w-full">{th.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Generated URL Box */}
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xs space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
                    Short Personalized Card Link
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(getInviteCardUrl());
                        toast.success("Personalized link copied!");
                      }}
                      className="text-[10px] text-emerald-700 hover:underline inline-flex items-center gap-1 font-semibold"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy Link</span>
                    </button>
                    <Link
                      href={getInviteCardUrl()}
                      target="_blank"
                      className="text-[10px] text-emerald-700 hover:underline inline-flex items-center gap-1 font-semibold"
                    >
                      <span>Test Card</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
                <p className="text-[11px] font-mono text-emerald-900 break-all bg-white p-2 border border-emerald-100 rounded-xs">
                  {getInviteCardUrl()}
                </p>
              </div>

              {/* Action Share Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleSendWhatsAppCard}
                  className="flex-1 bg-[#25D366] hover:bg-[#20BD5A] text-white py-3 px-4 rounded-xs font-semibold text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-2 shadow-md"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Send WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={handleSendEmailCard}
                  disabled={sendingEmail}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3 px-4 rounded-xs font-semibold text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sendingEmail ? "Mailing..." : "Send via Mail"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyInviteText}
                  className="px-4 py-3 bg-[#22201E] hover:bg-[#3A3632] text-white rounded-xs font-semibold text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              </div>
            </div>

            {/* Right Interactive Card Preview */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center">
              <div className="w-full mb-3 flex justify-between items-center px-1">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#888178]">
                  Live Digital Card Preview
                </span>
                <span className="text-[10px] text-[#C4B7A6] italic">Ready to broadcast</span>
              </div>

              {(() => {
                const currentThemeObj = INVITE_THEMES.find((t) => t.key === cardTheme) || INVITE_THEMES[0];
                return (
                  <div
                    className={`w-full max-w-md p-8 sm:p-10 rounded-sm border-2 shadow-xl relative overflow-hidden transition-all duration-300 text-center ${currentThemeObj.bgClass} ${currentThemeObj.borderClass} ${currentThemeObj.textClass}`}
                  >
                    <div className="absolute inset-3 border border-current/15 pointer-events-none rounded-2xs" />

                    <div className="relative z-10 space-y-6">
                      {["arabic_royal", "arabic_andalus", "arabic_desert", "arabic_ottoman", "arabic_mashrabiya"].includes(cardTheme) && (
                        <div className="space-y-1">
                          <p dir="rtl" lang="ar" style={{ fontFamily: "'Amiri', serif" }} className="text-2xl opacity-90">
                            {cardTheme === "arabic_desert" ? "بَارَكَ اللَّهُ لَكُمَا" : "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ"}
                          </p>
                          <p className="text-[9px] tracking-[0.25em] uppercase opacity-75">
                            {cardTheme === "arabic_desert" ? "May Allah Bless Your Union" : "Bismillahi Rahmani Raheem"}
                          </p>
                        </div>
                      )}
                      <div className="text-[10px] uppercase tracking-[0.35em] text-current/70">
                        The Wedding Celebration
                      </div>

                      <div className="font-serif text-3xl sm:text-4xl tracking-wide uppercase font-light">
                        {coupleNames}
                      </div>

                      <div className="w-12 h-[1px] bg-current/30 mx-auto" />

                      <div className="py-2.5 bg-current/5 border border-current/15 rounded-xs px-4">
                        <p className="text-[10px] uppercase tracking-widest text-current/60 mb-0.5">Inviting</p>
                        <p className="font-serif text-lg sm:text-xl font-medium tracking-wide">
                          {guestNameInput || "Honored Guest"}
                        </p>
                      </div>

                      {inviteNoteInput.trim() && (
                        <p className="font-serif italic text-sm sm:text-base leading-relaxed text-current/90 px-2">
                          &ldquo;{inviteNoteInput}&rdquo;
                        </p>
                      )}

                      <div className="text-xs uppercase tracking-[0.2em] space-y-1 pt-2">
                        <p className="font-semibold">{weddingDateDisplay}</p>
                        <p className="text-[11px] text-current/75">{venueName}</p>
                      </div>

                      <div className="pt-4 border-t border-current/15 flex gap-2 justify-center">
                        <button
                          onClick={handleSendWhatsAppCard}
                          className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-4 py-2 rounded-full text-[10px] font-semibold uppercase tracking-wider shadow-md hover:bg-[#20BD5A] transition-colors"
                        >
                          <MessageCircle className="w-3 h-3 fill-white" />
                          <span>WhatsApp</span>
                        </button>
                        <button
                          onClick={handleSendEmailCard}
                          className="inline-flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-full text-[10px] font-semibold uppercase tracking-wider shadow-md hover:bg-blue-500 transition-colors"
                        >
                          <Send className="w-3 h-3" />
                          <span>Email Card</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Tab 5: WhatsApp Studio */}
        {activeTab === "whatsapp" && (
          <div className="bg-white border border-[#E8E2D9] p-6 rounded-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E8E2D9] pb-4">
              <div>
                <h2 className="font-serif text-2xl text-[#22201E]">WhatsApp Studio</h2>
                <p className="text-xs text-[#888178]">Broadcast personalized invitations directly from your WhatsApp number.</p>
              </div>
              {userPlan !== "PRO" && (
                <div className="bg-amber-50 text-amber-800 px-4 py-2 rounded-sm text-xs font-bold border border-amber-200 flex items-center gap-2">
                  <Crown className="w-4 h-4" />
                  PRO FEATURE
                </div>
              )}
            </div>

            {userPlan !== "PRO" ? (
              <div className="text-center py-12 px-4">
                <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Smartphone className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl text-[#22201E] mb-2">Automated WhatsApp Broadcasting</h3>
                <p className="text-[#888178] max-w-lg mx-auto mb-6">
                  Upgrade to Pro to link your own WhatsApp number and broadcast your personalized invitations directly to hundreds of guests with a single click. No more copying and pasting links!
                </p>
                <button
                  onClick={() => setActiveTab("billing")}
                  className="bg-[#D4AF37] hover:bg-[#E6C35C] text-black px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-md hover:shadow-lg"
                >
                  Upgrade to Unlock
                </button>
              </div>
            ) : (
              <div className="space-y-4 sm:space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-[#FAF8F5] p-3 sm:p-4 border border-[#E8E2D9] rounded-sm gap-3">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    {waStatus === "CONNECTED" ? (
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0">
                        <Wifi className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                    ) : waStatus === "LOADING" ? (
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 animate-pulse shrink-0">
                        <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                        <WifiOff className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-xs sm:text-sm">Connection Status</h3>
                      <p className="text-[11px] sm:text-xs text-[#888178]">
                        {waStatus === "CONNECTED" ? "Linked & Ready" : waStatus === "LOADING" ? "Checking session..." : "Not Connected"}
                      </p>
                    </div>
                  </div>
                  <div>
                    {waStatus === "CONNECTED" ? (
                      <button onClick={handleWaDisconnect} className="text-[11px] sm:text-xs text-red-600 font-bold uppercase tracking-wider hover:underline py-1">
                        Disconnect
                      </button>
                    ) : (
                      <button onClick={() => checkWaStatus(false)} className="text-[11px] sm:text-xs text-blue-600 font-bold uppercase tracking-wider hover:underline flex items-center gap-1 py-1">
                        <RefreshCw className="w-3 h-3" /> Refresh Status
                      </button>
                    )}
                  </div>
                </div>

                {waStatus === "QR_READY" && waQr && (
                  <div className="text-center p-4 sm:p-8 bg-white border border-[#E8E2D9] rounded-sm">
                    <h3 className="font-serif text-lg sm:text-xl mb-1.5">Scan to Link WhatsApp</h3>
                    <p className="text-xs text-[#888178] mb-4 sm:mb-6">Open WhatsApp on your phone, go to Linked Devices, and scan this QR code.</p>
                    <div className="inline-block p-3 sm:p-4 bg-white border-2 border-gray-100 shadow-xs rounded-xl">
                      <img src={waQr} alt="WhatsApp QR Code" className="w-48 h-48 sm:w-64 sm:h-64 object-contain" />
                    </div>
                  </div>
                )}

                {waStatus === "CONNECTED" && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-3 sm:space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                          <label className="block text-[11px] sm:text-xs font-bold text-[#888178] uppercase tracking-wider">
                            Guest Phone Numbers
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setWaPickerMode("broadcast");
                              setWaContactsSearch("");
                              setWaContactsDialogOpen(true);
                              if (waContactsList.length === 0 && waStatus === "CONNECTED") {
                                fetchWaContacts();
                              }
                            }}
                            className="text-[11px] font-bold text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 px-2.5 py-1 rounded flex items-center gap-1.5 transition-colors"
                          >
                            <Search className="w-3.5 h-3.5" />
                            <span>Search &amp; Select Contacts ({waContactsList.length ? `${waContactsList.length} live` : "Live"})</span>
                          </button>
                        </div>
                        <p className="text-[10px] text-gray-500 mb-1.5">Enter numbers with country code, separated by commas (e.g. 919876543210, 918765432109).</p>
                        <textarea
                          value={waNumbers}
                          onChange={(e) => setWaNumbers(e.target.value)}
                          placeholder="919876543210, 918765432109..."
                          className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3 sm:px-4 py-2 sm:py-3 rounded-sm text-xs sm:text-sm focus:outline-none focus:border-[#C4B7A6] min-h-[120px] sm:min-h-[140px]"
                        />
                      </div>
                    </div>
                    <div className="space-y-3 sm:space-y-4">
                      <div>
                        <label className="block text-[11px] sm:text-xs font-bold text-[#888178] uppercase tracking-wider mb-1.5">
                          Message Template
                        </label>
                        <textarea
                          value={waMessage}
                          onChange={(e) => setWaMessage(e.target.value)}
                          className="w-full bg-[#FAF8F5] border border-[#E8E2D9] px-3 sm:px-4 py-2 sm:py-3 rounded-sm text-xs sm:text-sm focus:outline-none focus:border-[#C4B7A6] min-h-[120px] sm:min-h-[140px]"
                        />
                      </div>

                      <div className="bg-[#FAF8F5] border border-[#E8E2D9] p-3 rounded-sm space-y-3">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={waSendImage}
                            onChange={(e) => setWaSendImage(e.target.checked)}
                            className="w-4 h-4 rounded text-green-600 focus:ring-green-500 border-gray-300 cursor-pointer"
                          />
                          <span className="text-xs font-bold text-[#22201E] flex items-center gap-1.5">
                            <ImageIcon className="w-3.5 h-3.5 text-green-600" />
                            Attach Couple / Invite Photo (Optional)
                          </span>
                        </label>

                        {waSendImage && (
                          <div className="pt-2 border-t border-[#E8E2D9] space-y-3 pl-2 sm:pl-4">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#888178] uppercase tracking-wider mb-1.5">
                                Select Image from Invitation
                              </label>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto p-1.5 border border-[#E8E2D9] rounded bg-white">
                                {heroBgUrl && (
                                  <div
                                    onClick={() => setWaSelectedImageUrl(heroBgUrl)}
                                    className={`flex items-center gap-2 p-1.5 rounded cursor-pointer border text-xs transition-colors ${
                                      waSelectedImageUrl === heroBgUrl ? "border-green-600 bg-green-50 font-semibold text-green-900" : "border-gray-200 hover:bg-gray-50 text-gray-700"
                                    }`}
                                  >
                                    <img src={heroBgUrl} alt="Hero" className="w-9 h-9 object-cover rounded flex-shrink-0 border" />
                                    <span className="truncate">Main Hero Photo</span>
                                  </div>
                                )}
                                {photosList && photosList.map((photo, idx) => {
                                  const imgUrl = photo.src || photo.url;
                                  if (!imgUrl) return null;
                                  return (
                                    <div
                                      key={idx}
                                      onClick={() => setWaSelectedImageUrl(imgUrl)}
                                      className={`flex items-center gap-2 p-1.5 rounded cursor-pointer border text-xs transition-colors ${
                                        waSelectedImageUrl === imgUrl ? "border-green-600 bg-green-50 font-semibold text-green-900" : "border-gray-200 hover:bg-gray-50 text-gray-700"
                                      }`}
                                    >
                                      <img src={imgUrl} alt={`Gallery ${idx+1}`} className="w-9 h-9 object-cover rounded flex-shrink-0 border" />
                                      <span className="truncate">{photo.caption || `Gallery Photo #${idx + 1}`}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-semibold text-[#888178] uppercase tracking-wider mb-1">
                                  Upload New Photo to S3
                                </label>
                                <label className="flex items-center justify-center gap-2 w-full bg-white hover:bg-green-50 border border-dashed border-[#C4B7A6] hover:border-green-600 px-3 py-2 rounded cursor-pointer text-xs transition-colors font-medium text-gray-700">
                                  {waUploading ? (
                                    <>
                                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-green-600" />
                                      <span>Uploading to S3...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="w-3.5 h-3.5 text-green-600" />
                                      <span>Upload Image to S3</span>
                                    </>
                                  )}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleWaUpload}
                                    disabled={waUploading}
                                    className="hidden"
                                  />
                                </label>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-[#888178] uppercase tracking-wider mb-1">
                                  Or Enter Custom Image URL
                                </label>
                                <input
                                  type="text"
                                  value={waSelectedImageUrl}
                                  onChange={(e) => setWaSelectedImageUrl(e.target.value)}
                                  placeholder="https://your-domain.com/photo.jpg"
                                  className="w-full bg-white border border-[#E8E2D9] px-3 py-2 rounded text-xs focus:outline-none focus:border-green-600 text-gray-800"
                                />
                              </div>
                            </div>

                            {waSelectedImageUrl && (
                              <div className="flex items-center gap-3 pt-1 bg-white p-2 rounded border border-[#E8E2D9]">
                                <span className="text-[11px] font-semibold text-gray-500 uppercase">Selected Preview:</span>
                                <div className="relative w-12 h-12 rounded overflow-hidden border border-[#C4B7A6] shadow-sm flex-shrink-0">
                                  <img src={waSelectedImageUrl} alt="WA Preview" className="w-full h-full object-cover" />
                                </div>
                                <span className="text-[11px] text-gray-600 truncate flex-1">{waSelectedImageUrl}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={handleWaSend}
                        disabled={waSending}
                        className="w-full bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-sm text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {waSending ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        {waSending ? "Sending..." : "Send Broadcast"}
                      </button>
                    </div>
                  </div>
                )}

                {waStatus === "CONNECTED" && waLogs.length > 0 && (
                  <div className="mt-8 border-t border-[#E8E2D9] pt-8">
                    <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                      <div>
                        <h3 className="font-serif text-lg text-[#22201E]">Message Broadcast Logs</h3>
                        <p className="text-xs text-[#888178] mt-0.5">
                          Showing {Math.min((waLogsPage - 1) * 10 + 1, waLogs.length)} - {Math.min(waLogsPage * 10, waLogs.length)} of {waLogs.length} logs
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={fetchWaLogs}
                          disabled={waLogsLoading}
                          className="text-xs flex items-center gap-1.5 bg-white border border-[#E8E2D9] px-3 py-1.5 rounded hover:bg-gray-50 text-[#22201E] transition-colors font-medium disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${waLogsLoading ? 'animate-spin' : ''}`} />
                          Refresh
                        </button>
                        <button
                          onClick={handleClearWaLogs}
                          disabled={waClearingLogs}
                          className="text-xs flex items-center gap-1.5 bg-red-50 border border-red-200 px-3 py-1.5 rounded hover:bg-red-100 text-red-600 transition-colors font-medium disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {waClearingLogs ? "Clearing..." : "Clear Logs"}
                        </button>
                      </div>
                    </div>
                    <div className="w-full overflow-x-auto border border-[#E8E2D9] rounded">
                      <table className="w-full text-left text-xs whitespace-nowrap">
                        <thead>
                          <tr className="border-b border-[#E8E2D9] uppercase text-[#888178] bg-[#FAF8F5]">
                            <th className="py-2.5 px-3">Time</th>
                            <th className="py-2.5 px-3">Recipient</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3">Error</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8E2D9] bg-white">
                          {waLogs.slice((waLogsPage - 1) * 10, waLogsPage * 10).map((log: any) => (
                            <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                              <td className="py-2.5 px-3 text-gray-500">{new Date(log.createdAt).toLocaleString()}</td>
                              <td className="py-2.5 px-3 font-medium text-gray-800">{log.recipient}</td>
                              <td className="py-2.5 px-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  log.status === 'DELIVERED' || log.status === 'READ' || log.status === 'PLAYED' ? 'bg-green-100 text-green-800' :
                                  log.status === 'SENT' ? 'bg-blue-100 text-blue-800' :
                                  log.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {log.status}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-red-500 max-w-[200px] truncate" title={log.errorMessage || ""}>
                                {log.errorMessage || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {waLogs.length > 10 && (
                      <div className="flex items-center justify-between mt-4 pt-2">
                        <div className="text-xs text-[#888178]">
                          Page <span className="font-semibold text-[#22201E]">{waLogsPage}</span> of <span className="font-semibold text-[#22201E]">{Math.ceil(waLogs.length / 10)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setWaLogsPage(p => Math.max(1, p - 1))}
                            disabled={waLogsPage === 1}
                            className="text-xs px-3 py-1.5 border border-[#E8E2D9] rounded bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-[#22201E] font-medium transition-colors"
                          >
                            Previous
                          </button>
                          <button
                            onClick={() => setWaLogsPage(p => Math.min(Math.ceil(waLogs.length / 10), p + 1))}
                            disabled={waLogsPage >= Math.ceil(waLogs.length / 10)}
                            className="text-xs px-3 py-1.5 border border-[#E8E2D9] rounded bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-[#22201E] font-medium transition-colors"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: RSVPs */}
        {activeTab === "rsvps" && (
          <div className="bg-white border border-[#E8E2D9] p-6 rounded-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E8E2D9] pb-4">
              <div>
                <h2 className="font-serif text-2xl text-[#22201E]">Guest RSVP Responses &amp; Analytics</h2>
                <p className="text-xs text-[#888178]">Real-time visitor tracking and RSVP conversion analytics.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="bg-[#FAF8F5] border border-[#E8E2D9] p-3 rounded-sm flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800">
                    <Eye className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-[#888178] uppercase font-bold tracking-wider">Unique Visitors</p>
                    <p className="text-lg font-serif font-bold text-[#22201E]">{viewCount}</p>
                  </div>
                </div>
                <div className="bg-[#FAF8F5] border border-[#E8E2D9] p-3 rounded-sm flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-800">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-[#888178] uppercase font-bold tracking-wider">Total RSVPs</p>
                    <p className="text-lg font-serif font-bold text-[#22201E]">{rsvps.length}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* RSVP Deadline Quick Config inside RSVPs tab */}
            <div className="bg-amber-50/70 border border-amber-200/80 p-4 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h4 className="font-serif font-bold text-amber-950 text-base flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-amber-700" /> RSVP Deadline &amp; Cutoff Control
                </h4>
                <p className="text-xs text-amber-800/80 mt-0.5">
                  Set an optional deadline after which RSVP form submissions will automatically close on your digital invitation.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="datetime-local"
                  value={rsvpDeadline}
                  onChange={(e) => setRsvpDeadline(e.target.value)}
                  className="bg-white border border-amber-300 px-3 py-2 text-xs rounded-xs font-mono text-[#22201E] min-w-[200px]"
                />
                {rsvpDeadline && (
                  <button
                    type="button"
                    onClick={() => setRsvpDeadline("")}
                    className="px-3 py-2 bg-amber-200/60 hover:bg-amber-200 text-amber-900 text-xs font-semibold rounded-xs transition-colors"
                  >
                    Clear Deadline
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => handleSaveInvitation(e as any)}
                  className="px-4 py-2 bg-[#22201E] hover:bg-[#3A3632] text-white text-xs font-bold uppercase tracking-widest rounded-xs transition-colors shadow-sm"
                >
                  Save Cutoff
                </button>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead>
                  <tr className="border-b border-[#E8E2D9] uppercase text-[#888178]">
                    <th className="py-3 px-2">Guest Name</th>
                    <th className="py-3 px-2">Attending</th>
                    <th className="py-3 px-2">Count</th>
                    <th className="py-3 px-2">Dietary / Allergies</th>
                    <th className="py-3 px-2">Song Request</th>
                  </tr>
                </thead>
              <tbody className="divide-y divide-[#E8E2D9]">
                {rsvps.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-2 font-medium">{r.name}</td>
                    <td className="py-3 px-2"><span className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-bold">{r.attending}</span></td>
                    <td className="py-3 px-2">{r.guests}</td>
                    <td className="py-3 px-2">{r.dietary} ({r.allergies})</td>
                    <td className="py-3 px-2 font-serif italic text-amber-700">{r.songRequest || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}

        {/* Tab 6: Gift Shop & Shagun Registry */}
        {activeTab === "registry" && (
          <div className="bg-white border border-[#E8E2D9] p-6 rounded-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E8E2D9] pb-4">
              <div>
                <h2 className="font-serif text-2xl text-[#22201E] flex items-center gap-2">
                  <Gift className="w-6 h-6 text-amber-600" />
                  <span>Gift Boutique &amp; Digital Shagun Logs</span>
                </h2>
                <p className="text-xs text-[#888178]">
                  Track guest gift sessions, Shagun monetary contributions, and heartfelt blessings received from your digital invitation &amp; RSVP modal.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="bg-[#FAF8F5] border border-[#E8E2D9] p-3 rounded-sm flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-800">
                    <Gift className="w-4 h-4" />
                  </div>
                  {(() => {
                    let logs: any[] = [];
                    if (typeof localStorage !== "undefined") {
                      try {
                        logs = JSON.parse(localStorage.getItem(`vivaha_gift_logs_${slugInput}`) || "[]");
                      } catch (e) {}
                    }
                    const totalAmt = logs.reduce((acc, l) => acc + (Number(l.amount) || 0), 0);
                    return (
                      <div>
                        <p className="text-[10px] text-[#888178] uppercase font-bold tracking-wider">Total Gifts / Shagun</p>
                        <p className="text-lg font-serif font-bold text-[#22201E]">
                          ₹{totalAmt.toLocaleString()}
                        </p>
                      </div>
                    );
                  })()}
                </div>
                <div className="bg-[#FAF8F5] border border-[#E8E2D9] p-3 rounded-sm flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  {(() => {
                    let logs: any[] = [];
                    if (typeof localStorage !== "undefined") {
                      try {
                        logs = JSON.parse(localStorage.getItem(`vivaha_gift_logs_${slugInput}`) || "[]");
                      } catch (e) {}
                    }
                    return (
                      <div>
                        <p className="text-[10px] text-[#888178] uppercase font-bold tracking-wider">Gift Sessions</p>
                        <p className="text-lg font-serif font-bold text-[#22201E]">{logs.length} Confirmed</p>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Quick UPI & Gift Shop Settings */}
            <div className="bg-[#FAF8F5] border border-[#E8E2D9] p-5 rounded-sm space-y-4 shadow-sm">
              <h4 className="font-serif text-base font-bold text-[#22201E] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" /> Wishlist Boutique &amp; Razorpay Payment Configuration
              </h4>
              <p className="text-xs text-[#55514C]">
                Connect your Indian bank account or live Razorpay key so gift contributions and cash Shagun settle directly and instantly into your account.
              </p>

              <div className="flex items-center justify-between p-4 bg-white border border-[#E8E2D9] rounded-sm shadow-xs">
                <div>
                  <h5 className="font-serif text-sm font-bold text-[#22201E] flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-amber-600" /> Enable Gift Boutique &amp; Shagun Registry on Invitation Card
                  </h5>
                  <p className="text-xs text-[#888178]">
                    Turn ON to display the Gift &amp; Shagun button on your live invitation page and RSVP modal. Turn OFF to completely hide gift options from guests.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0 ml-4">
                  <input
                    type="checkbox"
                    checked={enableGiftRegistry}
                    onChange={(e) => setEnableGiftRegistry(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#22201E]" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1">
                    Couple&apos;s Direct UPI ID (GPay / Paytm)
                  </label>
                  <input
                    type="text"
                    value={upiVpa}
                    onChange={(e) => setUpiVpa(e.target.value)}
                    placeholder="e.g. 9876543210@paytm / couple@okaxis"
                    className="w-full bg-white border border-[#E8E2D9] px-3.5 py-2 text-xs rounded-xs font-mono text-[#22201E] focus:outline-hidden focus:border-[#22201E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1 flex items-center justify-between">
                    <span>Custom GPay/Paytm QR Code Image</span>
                    <span className="text-[10px] text-blue-600 font-bold">Optional</span>
                  </label>
                  <input
                    type="text"
                    value={upiQrCodeUrl}
                    onChange={(e) => setUpiQrCodeUrl(e.target.value)}
                    placeholder="Paste QR image URL or leave blank for auto QR"
                    className="w-full bg-white border border-[#E8E2D9] px-3.5 py-2 text-xs rounded-xs font-mono text-[#22201E] focus:outline-hidden focus:border-[#22201E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#55514C] mb-1 flex items-center justify-between">
                    <span>⚡ Razorpay API Key ID</span>
                    <span className="text-[10px] text-emerald-600 font-bold">Recommended</span>
                  </label>
                  <input
                    type="text"
                    value={razorpayKeyId}
                    onChange={(e) => setRazorpayKeyId(e.target.value)}
                    placeholder="e.g. rzp_live_xxxxxxxxxxxxx"
                    className="w-full bg-white border border-[#E8E2D9] px-3.5 py-2 text-xs rounded-xs font-mono text-[#22201E] focus:outline-hidden focus:border-[#22201E]"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={(e) => handleSaveInvitation(e as any)}
                  className="px-5 py-2.5 bg-[#22201E] hover:bg-[#3A3632] text-white text-xs font-bold uppercase tracking-widest rounded-xs transition-colors shadow-md flex items-center gap-2"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save Payment Settings &amp; Enable Boutique</span>
                </button>
              </div>
            </div>

            {/* Recent Gift Contributions & Shagun Table */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h4 className="font-serif text-lg font-bold text-[#22201E]">Recent Guest Gift Sessions &amp; Payment Tracking</h4>
                <span className="text-xs text-[#888178] font-mono">Verified Ledger &bull; Auto-synchronized</span>
              </div>
              <div className="w-full overflow-x-auto border border-[#E8E2D9] rounded-sm shadow-sm">
                <table className="w-full text-left text-xs whitespace-nowrap">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#E8E2D9] uppercase text-[#888178] font-bold">
                      <th className="py-3 px-3">Guest Name</th>
                      <th className="py-3 px-3">Gift Item / Shagun Title</th>
                      <th className="py-3 px-3">Amount</th>
                      <th className="py-3 px-3">Payment Gateway / Mode</th>
                      <th className="py-3 px-3">Transaction ID (`pay_xxx`)</th>
                      <th className="py-3 px-3">Personal Blessing Note</th>
                      <th className="py-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E2D9] bg-white">
                    {(() => {
                      let logs: any[] = [];
                      if (typeof localStorage !== "undefined") {
                        try {
                          logs = JSON.parse(localStorage.getItem(`vivaha_gift_logs_${slugInput}`) || "[]");
                        } catch (e) {}
                      }

                      if (logs.length === 0) {
                        return (
                          <tr>
                            <td colSpan={7} className="py-12 px-6 text-center">
                              <div className="flex flex-col items-center justify-center space-y-2.5 max-w-md mx-auto text-[#888178]">
                                <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600">
                                  <Gift className="w-6 h-6" />
                                </div>
                                <h5 className="font-serif text-base font-bold text-[#22201E]">No Gift Contributions or Shagun Received Yet</h5>
                                <p className="text-xs leading-relaxed text-[#55514C]">
                                  As soon as your wedding guests bless you with gifts or digital Shagun via Razorpay, UPI, or Card on your invitation page, their verified transaction receipts and heartfelt notes will appear right here in real time.
                                </p>
                              </div>
                            </td>
                          </tr>
                        );
                      }

                      return logs.map((log, idx) => (
                        <tr key={log.id || idx} className="hover:bg-[#FAF8F5]/80 transition-colors">
                          <td className="py-3 px-3 font-bold text-[#22201E]">{log.senderName || "Guest Blessing"}</td>
                          <td className="py-3 px-3 text-amber-900 font-medium max-w-[200px] truncate">{log.itemTitle || "Wedding Gift"}</td>
                          <td className="py-3 px-3 font-mono font-bold text-emerald-700">
                            {log.currencySymbol || "₹"}{Number(log.amount || 0).toLocaleString()}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                                log.paymentMethod === "razorpay" || log.paymentGateway?.includes("Razorpay")
                                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                                  : log.paymentMethod === "upi"
                                  ? "bg-blue-100 text-blue-800 border border-blue-300"
                                  : log.paymentMethod === "card"
                                  ? "bg-purple-100 text-purple-800 border border-purple-300"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {log.paymentMethod === "razorpay" || log.paymentGateway?.includes("Razorpay") ? (
                                <Zap className="w-3 h-3 text-amber-600 fill-current" />
                              ) : null}
                              {log.paymentGateway || (log.paymentMethod === "razorpay" ? "Razorpay (Verified)" : "Direct Transfer")}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-xs text-[#55514C] select-all">
                            {log.paymentId || "pay_Verified"}
                          </td>
                          <td className="py-3 px-3 font-serif italic text-[#55514C] max-w-xs truncate">
                            &ldquo;{log.blessingNote || "Best wishes!"}&rdquo;
                          </td>
                          <td className="py-3 px-3 text-emerald-600 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> {log.paymentStatus || "PAID"}
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 7: Physical Bulk Print Orders */}
        {activeTab === "bulk-print" && !isDemoUser && (
          <div className="space-y-8">
            <div className="bg-white border border-[#E8E2D9] p-6 sm:p-8 rounded-sm shadow-2xs space-y-6">
              <div>
                <div className="flex items-center gap-2 text-amber-600 text-xs font-semibold uppercase tracking-wider mb-1">
                  <Printer className="w-4 h-4" />
                  <span>Physical Card Bulk Print Studio</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#22201E]">Order Physical Luxury Wedding Cards</h2>
                <p className="text-xs text-[#55514C] mt-1 leading-relaxed">
                  Select your physical card design and customize bulk quantities (minimum 100 units). Once requested, instant alerts are dispatched to our production team (<strong className="text-black">ashwinachu9525@gmail.com</strong>) and your registered email.
                </p>
              </div>

              {/* Design Selector Tabs */}
              <div className="flex flex-wrap gap-2 border-b border-[#E8E2D9] pb-4">
                {PRINT_CARD_DESIGNS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setSelectedDesign(d);
                      setActiveGalleryIdx(0);
                    }}
                    className={`px-4 py-2 text-xs font-bold rounded-xs transition-all border ${
                      selectedDesign.id === d.id
                        ? "bg-[#22201E] text-white border-[#22201E] shadow-sm"
                        : "bg-white text-[#55514C] border-[#E8E2D9] hover:bg-gray-50"
                    }`}
                  >
                    {d.name}
                  </button>
                ))}
              </div>

              {/* 🛍️ Exact Printo E-Commerce Product Studio Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
                {/* 1. Left Gallery & Image Canvas Column (col-span-7) */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="bg-[#F8F9FA] p-6 sm:p-10 rounded-sm border border-[#E5E7EB] flex items-center justify-center min-h-[460px] shadow-sm relative group overflow-hidden">
                    {activeGalleryIdx === 0 ? (
                      /* Main Photographic Product Mockup (Exact Printo Arch Bi-Fold & Envelope) */
                      <div className="relative flex flex-col items-center justify-center">
                        <img
                          src={selectedDesign.gallery?.[activeGalleryIdx] || selectedDesign.previewImg}
                          alt={selectedDesign.name}
                          className="max-h-[420px] w-auto object-contain drop-shadow-xl transition-all duration-300 group-hover:scale-[1.02]"
                        />
                        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm border border-purple-200 px-3 py-1 rounded shadow-xs text-[11px] font-bold text-[#662D91]">
                          ✨ Real Physical Card Photography
                        </div>
                      </div>
                    ) : (
                      /* Other Gallery Images / Specs */
                      <img
                        src={selectedDesign.gallery?.[activeGalleryIdx] || selectedDesign.previewImg}
                        alt={`${selectedDesign.name} angle ${activeGalleryIdx + 1}`}
                        className="max-h-[420px] w-auto object-contain drop-shadow-lg transition-all duration-300 group-hover:scale-[1.02]"
                      />
                    )}

                    <span className="absolute bottom-3 left-3 bg-white/95 text-[10px] font-mono text-[#55514C] px-3 py-1 rounded shadow-xs border border-[#E5E7EB]">
                      {activeGalleryIdx === 0
                        ? "View 1: Bi-Fold Card & Matching Envelope Suite"
                        : activeGalleryIdx === 1
                        ? "View 2: Flat Floral Foil Front Design"
                        : activeGalleryIdx === 2
                        ? "View 3: Shape & Fold Options Guide"
                        : "View 4: Size & Envelope Comparison Chart"}
                    </span>
                  </div>

                  {/* Horizontal 4-Thumbnail Selector Below Image */}
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { img: selectedDesign.gallery?.[0] || selectedDesign.previewImg, label: "Open Suite" },
                      { img: selectedDesign.gallery?.[1] || selectedDesign.previewImg, label: "Flat Front" },
                      { img: selectedDesign.gallery?.[2] || selectedDesign.previewImg, label: "Shape Chart" },
                      { img: selectedDesign.gallery?.[3] || selectedDesign.previewImg, label: "Size Chart" },
                    ].map((thumb, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveGalleryIdx(idx)}
                        className={`aspect-[4/3] rounded overflow-hidden transition-all bg-white p-1.5 border flex flex-col items-center justify-center ${
                          activeGalleryIdx === idx
                            ? "border-2 border-[#662D91] shadow-md scale-[1.03]"
                            : "border-[#E5E7EB] opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img src={thumb.img} alt={thumb.label} className="w-full h-12 object-contain" />
                        <span className="text-[10px] font-bold text-[#38414A] mt-1 block truncate w-full text-center">
                          {thumb.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Right Column Product Specifications & Order Dropdowns (col-span-5) */}
                <div className="lg:col-span-5 space-y-5 text-[#38414A]">
                  <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-4">
                    <div>
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#111827] leading-tight">
                        Wedding Invitations
                      </h2>
                      <p className="text-xs text-[#6B7280] mt-1 font-mono">{selectedDesign.sku}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toast.success("Share product link copied to clipboard!")}
                      className="p-2 border border-[#E5E7EB] rounded-full hover:bg-gray-100 text-[#38414A] transition-colors"
                      title="Share Product"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Product Highlights Bullet Points */}
                  <div className="text-xs sm:text-sm text-[#4B5563] space-y-2 leading-relaxed">
                    <p>Make your big day unforgettable with our elegant wedding invitations, perfect for any celebration style.</p>
                    <ul className="list-disc list-inside space-y-1 pl-1 text-[#374151]">
                      <li>Available in 3 sizes - A5, DL and A6</li>
                      <li>Choose from a variety of shapes and 3 different paper materials.</li>
                      <li>Design your own invitation with custom couple names and wedding photo.</li>
                      <li>Comes with plain envelopes as standard or upgrade to custom printed envelopes.</li>
                      <li>Order from as low as 100 units.</li>
                    </ul>
                  </div>

                  {/* Same-Day Express Delivery Notice Banner */}
                  <div className="bg-[#FAF5FF] border border-[#E9D5FF] rounded-md p-3 text-xs text-[#662D91] font-semibold flex items-start gap-2">
                    <span className="text-base">⚡</span>
                    <span>
                      Order before <strong>4:30 PM</strong> and enjoy same-day delivery within 4–6 hours in <strong>Bengaluru, Pune, Hyderabad, NCR &amp; Chennai</strong>.
                    </span>
                  </div>

                  {/* Interactive Printo Dropdown Selectors */}
                  <div className="space-y-4 pt-2 border-t border-[#E5E7EB]">
                    <div>
                      <label className="block text-xs font-bold text-[#374151] mb-1.5">Type &amp; Shapes</label>
                      <select
                        value={typeShape}
                        onChange={(e) => setTypeShape(e.target.value)}
                        className="w-full bg-white border border-[#D1D5DB] rounded-md px-3.5 py-2.5 text-sm font-medium text-[#111827] focus:outline-none focus:border-[#662D91] focus:ring-1 focus:ring-[#662D91]"
                      >
                        <option value="Flat">Flat</option>
                        <option value="Bi-Fold Arch Frame">Bi-Fold Arch Frame</option>
                        <option value="Pocket Folio Suite">Pocket Folio Suite</option>
                        <option value="Royal Scroll Case">Royal Scroll Case</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#374151] mb-1.5">Card Sizes</label>
                      <select
                        value={cardSize}
                        onChange={(e) => setCardSize(e.target.value)}
                        className="w-full bg-white border border-[#D1D5DB] rounded-md px-3.5 py-2.5 text-sm font-medium text-[#111827] focus:outline-none focus:border-[#662D91] focus:ring-1 focus:ring-[#662D91]"
                      >
                        <option value="A5">A5 (148 x 210 mm)</option>
                        <option value="DL">DL Long (99 x 210 mm)</option>
                        <option value="A6">A6 Compact (105 x 148 mm)</option>
                        <option value="Royal Box">Royal Box (9 x 11.5 in)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#374151] mb-1.5">Paper Type</label>
                      <select
                        value={paperType}
                        onChange={(e) => setPaperType(e.target.value)}
                        className="w-full bg-white border border-[#D1D5DB] rounded-md px-3.5 py-2.5 text-sm font-medium text-[#111827] focus:outline-none focus:border-[#662D91] focus:ring-1 focus:ring-[#662D91]"
                      >
                        <option value="Smooth Paper">Smooth Paper</option>
                        <option value="350 GSM Velvet Matte">350 GSM Velvet Matte</option>
                        <option value="Handmade Sandalwood Ivory">Handmade Sandalwood Ivory</option>
                        <option value="Pearl Metallic Stock">Pearl Metallic Stock</option>
                      </select>
                    </div>
                  </div>

                  {/* Order Customization & Submission Box */}
                  <form onSubmit={handlePlaceBulkPrintOrder} className="bg-[#F8F9FA] p-5 rounded-md border border-[#E5E7EB] space-y-4 pt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#374151] mb-1">Quantity (Min 100)</label>
                        <input
                          type="number"
                          min={100}
                          step={25}
                          required
                          value={orderQuantity}
                          onChange={(e) => setOrderQuantity(Number(e.target.value))}
                          className="w-full bg-white border border-[#D1D5DB] px-3.5 py-2 text-sm font-bold text-[#111827] rounded-md focus:outline-none focus:border-[#662D91]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#374151] mb-1">Total Estimated</label>
                        <div className="w-full bg-white border border-[#D1D5DB] px-3.5 py-2 text-sm font-serif font-bold text-[#662D91] rounded-md">
                          ₹{(orderQuantity * selectedDesign.price).toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#4B5563] mb-1">Mobile Contact</label>
                        <input
                          type="tel"
                          required
                          value={orderContactMobile}
                          onChange={(e) => setOrderContactMobile(e.target.value)}
                          className="w-full bg-white border border-[#D1D5DB] px-3 py-1.5 text-xs rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#4B5563] mb-1">Delivery PIN &amp; City</label>
                        <input
                          type="text"
                          required
                          value={orderDeliveryAddress}
                          onChange={(e) => setOrderDeliveryAddress(e.target.value)}
                          placeholder="e.g. 560001, Bangalore"
                          className="w-full bg-white border border-[#D1D5DB] px-3 py-1.5 text-xs rounded-md"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={placingOrder}
                      className="w-full bg-[#662D91] hover:bg-[#522178] text-white font-bold py-3.5 text-sm uppercase tracking-wider rounded-md transition-all shadow-md flex items-center justify-center gap-2"
                    >
                      <Printer className="w-4 h-4 text-white" />
                      <span>{placingOrder ? "Placing Order..." : "Order Physical Cards Now"}</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Live Order Tracking Table */}
            <div className="bg-white border border-[#E8E2D9] p-6 sm:p-8 rounded-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-xl text-[#22201E]">Your Print Order History &amp; Live Tracking</h3>
                  <p className="text-xs text-[#888178]">Real-time fulfillment updates managed by Super Admin team.</p>
                </div>
                <button
                  onClick={() => {
                    try {
                      const ordStr = localStorage.getItem("vivaha_print_orders") || "[]";
                      setUserOrders(JSON.parse(ordStr));
                      toast.success("Refreshed live order tracking statuses!");
                    } catch (e) {}
                  }}
                  className="p-2 border border-[#E8E2D9] rounded hover:bg-gray-50 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 text-[#55514C]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh Status</span>
                </button>
              </div>

              {userOrders.length === 0 ? (
                <div className="p-8 text-center bg-[#FAF8F5] border border-dashed border-[#C4B7A6] rounded-xs text-xs text-[#888178]">
                  No bulk physical print orders requested yet. Select a luxury card design above to get started!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8E2D9] uppercase text-[#888178] tracking-wider">
                        <th className="py-3 px-3">Order ID</th>
                        <th className="py-3 px-3">Card Design Option</th>
                        <th className="py-3 px-3">Quantity</th>
                        <th className="py-3 px-3">Total Cost</th>
                        <th className="py-3 px-3">Order Date</th>
                        <th className="py-3 px-3 text-right">Fulfillment Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E2D9]">
                      {userOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-[#FAF8F5]">
                          <td className="py-3.5 px-3 font-mono font-bold text-[#22201E]">{ord.id}</td>
                          <td className="py-3.5 px-3 font-medium text-[#22201E]">{ord.design}</td>
                          <td className="py-3.5 px-3 font-bold">{ord.quantity} units</td>
                          <td className="py-3.5 px-3 font-serif font-bold text-[#D4AF37]">₹{ord.totalAmount?.toLocaleString("en-IN")}</td>
                          <td className="py-3.5 px-3 text-[#66625D]">{ord.orderedAt}</td>
                          <td className="py-3.5 px-3 text-right">
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                ord.status === "Delivered"
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                  : ord.status === "In Transit"
                                  ? "bg-blue-100 text-blue-800 border border-blue-300"
                                  : ord.status === "In Progress"
                                  ? "bg-purple-100 text-purple-800 border border-purple-300"
                                  : "bg-amber-100 text-amber-800 border border-amber-300"
                              }`}
                            >
                              {ord.status === "Delivered" ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : ord.status === "In Transit" ? (
                                <Truck className="w-3 h-3" />
                              ) : ord.status === "In Progress" ? (
                                <Package className="w-3 h-3" />
                              ) : (
                                <Clock className="w-3 h-3" />
                              )}
                              <span>{ord.status || "In Review"}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 7: Payment Management & Pro Account Upgrade */}
        {activeTab === "billing" && (
          <div className="max-w-5xl mx-auto space-y-8">
            {/* Subscription Status Banner */}
            <div className={`p-6 sm:p-8 rounded-sm border shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 ${
              userPlan === "PRO"
                ? "bg-gradient-to-r from-[#FAF5FF] via-[#FFFDF9] to-[#FAF8F5] border-[#662D91]"
                : "bg-white border-[#E8E2D9]"
            }`}>
              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${
                  userPlan === "PRO"
                    ? "bg-[#662D91] text-white shadow-md"
                    : "bg-gray-100 text-gray-600 border border-gray-300"
                }`}>
                  {userPlan === "PRO" ? <Crown className="w-7 h-7" /> : <CreditCard className="w-7 h-7" />}
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded ${
                      userPlan === "PRO"
                        ? "bg-[#662D91] text-white"
                        : "bg-gray-200 text-gray-800"
                    }`}>
                      {userPlan === "PRO" ? "💎 Pro Account Active" : proTransactions.some((t) => t.status === "Pending Approval") ? "⏳ Approval Pending" : "Free Account"}
                    </span>
                    {userPlan === "PRO" && (
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        ✨ 100% Ad-Free Experience
                      </span>
                    )}
                    {userPlan === "FREE" && proTransactions.some((t) => t.status === "Pending Approval") && (
                      <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 animate-pulse">
                        ⏳ Awaiting Super Admin Approval
                      </span>
                    )}
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#22201E] mt-2 font-bold">
                    {userPlan === "PRO" ? "Lifetime Pro Subscription" : "VivahaLuxe Free Plan"}
                  </h2>
                  <p className="text-xs text-[#55514C] mt-1 max-w-2xl leading-relaxed">
                    {userPlan === "PRO"
                      ? "Your wedding website and portal are completely ad-free. Enjoy exclusive premium features, unlimited RSVP exports, and priority concierge support."
                      : proTransactions.some((t) => t.status === "Pending Approval")
                      ? "Your Pro upgrade request has been submitted and is currently awaiting review and approval by the Super Administrator. You will be notified once activated."
                      : "Your account currently displays partner advertisements on the landing page and dashboard. Submit a Pro upgrade request for ₹499 — activation requires Super Admin approval."}
                  </p>
                </div>
              </div>

              {userPlan === "FREE" && (
                <div className="text-center md:text-right shrink-0">
                  <div className="text-xs text-[#888178] uppercase font-bold tracking-wider">One-Time Fee</div>
                  <div className="font-serif text-3xl font-bold text-[#662D91]">₹499</div>
                  <div className="text-[10px] text-emerald-700 font-semibold">Lifetime Access • Activated by Super Admin</div>
                </div>
              )}
            </div>

            {/* Feature Comparison Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-sm border border-[#E8E2D9] space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3">
                  <h3 className="font-serif text-lg font-bold text-[#22201E]">Free Account Features</h3>
                  <span className="text-xs font-mono text-[#888178]">Included</span>
                </div>
                <ul className="space-y-3 text-xs text-[#55514C]">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Create &amp; host custom wedding invitation portal</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Digital RSVP management &amp; QR code check-in</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Physical bulk print order placement studio</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-amber-700 font-medium">
                    <span className="w-4 h-4 rounded-full bg-amber-100 flex items-center justify-center text-[10px] font-bold">📢</span>
                    <span>Displays sponsored partner ads on landing page</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gradient-to-br from-[#FAF5FF] to-white p-6 rounded-sm border-2 border-[#662D91] space-y-4 shadow-sm relative">
                <div className="absolute -top-3 right-4 bg-[#662D91] text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded shadow-xs">
                  Recommended
                </div>
                <div className="flex items-center justify-between border-b border-purple-200 pb-3">
                  <h3 className="font-serif text-lg font-bold text-[#662D91] flex items-center gap-1.5">
                    <Crown className="w-4 h-4" />
                    <span>Pro Account Benefits</span>
                  </h3>
                  <span className="text-xs font-bold text-[#662D91]">₹499 Flat</span>
                </div>
                <ul className="space-y-3 text-xs text-[#22201E] font-medium">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#662D91] shrink-0" />
                    <span>Everything included in Free Account</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-[#662D91]">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>100% Ad-Free across all landing pages &amp; invitation views</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#662D91] shrink-0" />
                    <span>Priority 4-hour express card printing queue</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#662D91] shrink-0" />
                    <span>VIP dedicated designer support &amp; custom domain setup</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Razorpay Checkout Card (Only if Free) */}
            {userPlan === "FREE" && (
              <div className="bg-white border border-[#E8E2D9] p-6 sm:p-8 rounded-sm shadow-md space-y-6">
                <div className="border-b border-[#E8E2D9] pb-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#22201E]">Upgrade to Pro — ₹499 (Lifetime)</h3>
                    <p className="text-xs text-[#888178] mt-1">Pay securely via Razorpay. Supports UPI, Cards, Net Banking, Wallets and more. Ads removed instantly after payment.</p>
                  </div>
                  {/* Razorpay Logo */}
                  <div className="shrink-0 bg-[#072654] px-3 py-1.5 rounded text-white text-xs font-bold tracking-wider">
                    razor<span className="text-[#3395FF]">pay</span>
                  </div>
                </div>

                {/* Accepted Payment Methods */}
                <div className="space-y-2">
                  <p className="text-[11px] uppercase font-bold tracking-widest text-[#888178]">Accepted Payment Methods</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: "UPI", color: "#6B21A8", sub: "GPay · PhonePe · Paytm" },
                      { label: "Visa", color: "#1A1F71", sub: "Debit / Credit" },
                      { label: "Mastercard", color: "#EB001B", sub: "Debit / Credit" },
                      { label: "RuPay", color: "#0A5C99", sub: "National Card" },
                      { label: "Net Banking", color: "#065F46", sub: "50+ Banks" },
                      { label: "Wallets", color: "#92400E", sub: "Amazon · Mobikwik" },
                    ].map((m) => (
                      <div key={m.label} className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded px-2.5 py-1.5">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: m.color }}
                        />
                        <div>
                          <div className="text-[10px] font-bold text-[#22201E]">{m.label}</div>
                          <div className="text-[9px] text-[#888178]">{m.sub}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Security Note */}
                <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded p-3.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-emerald-900">Secure · PCI-DSS Compliant · 256-bit SSL</p>
                    <p className="text-[11px] text-emerald-700 mt-0.5">Your payment is processed by Razorpay — a certified RBI-regulated payment gateway. VivahaLuxe does not store any card details. Payment reference is tracked in our secure database.</p>
                  </div>
                </div>

                {/* Pay Button */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                  <div className="text-center sm:text-left">
                    <div className="font-serif text-3xl font-bold text-[#662D91]">₹499</div>
                    <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">One-time • Lifetime Access • Ads Removed Instantly</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRazorpayCheckout}
                    disabled={upgradingPro}
                    className="flex items-center gap-3 bg-[#3395FF] hover:bg-[#2276CC] disabled:opacity-60 text-white font-bold px-8 py-4 rounded text-sm uppercase tracking-widest shadow-lg transition-all"
                  >
                    {upgradingPro ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Opening Razorpay...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4 text-yellow-300" />
                        <span>Pay ₹499 via Razorpay</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Pending Approval Alert Banner */}
            {userPlan === "FREE" && proTransactions.some((t) => t.status === "Pending Approval") && (
              <div className="bg-amber-50 border-2 border-amber-300 rounded-sm p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0 text-xl">
                  ⏳
                </div>
                <div>
                  <p className="text-sm font-bold text-amber-900">Pro Request Pending Super Admin Approval</p>
                  <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                    Your upgrade request has been received. The Super Administrator will review your payment and activate your Pro status shortly. Once approved, all advertisements will be removed automatically.
                  </p>
                  <p className="text-[11px] text-amber-700 mt-2 font-semibold">📧 Contact Support: ashwinachu9525@gmail.com</p>
                </div>
              </div>
            )}

            {/* Subscription Requests & Payment History Table */}
            <div className="bg-white border border-[#E8E2D9] p-6 sm:p-8 rounded-sm shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#22201E]">Subscription Requests &amp; Payment History</h3>
                  <p className="text-xs text-[#888178]">Track the status of your Pro upgrade request. Status is updated by the Super Admin.</p>
                </div>
                <Receipt className="w-5 h-5 text-[#888178]" />
              </div>

              <div className="overflow-x-auto border border-[#E8E2D9] rounded">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F5] text-[#888178] uppercase text-[10px] tracking-wider border-b border-[#E8E2D9]">
                    <tr>
                      <th className="py-3 px-4">Razorpay Payment ID</th>
                        <th className="py-3 px-4">Order Reference</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Method</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E2D9]">
                      {proTransactions.length > 0 ? (
                        proTransactions.map((tx, idx) => (
                          <tr key={idx} className={tx.isDemo ? "bg-amber-50/50" : ""}>
                            <td className="py-3.5 px-4 font-mono text-[11px] font-bold text-[#662D91] max-w-[130px] truncate" title={tx.txId || tx.razorpayPaymentId}>
                              {tx.isDemo && <span className="mr-1.5 bg-amber-200 text-amber-800 text-[8px] px-1 py-0.5 rounded font-bold font-sans">DEMO</span>}
                              {tx.razorpayPaymentId || tx.txId || "—"}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-[10px] text-[#888178] max-w-[120px] truncate" title={tx.razorpayOrderId}>
                              {tx.razorpayOrderId || "—"}
                            </td>
                            <td className="py-3.5 px-4 font-bold text-[#22201E]">₹{tx.amount || 499}.00</td>
                            <td className="py-3.5 px-4 text-[#55514C]">{tx.paymentMethod || "Razorpay"}</td>
                            <td className="py-3.5 px-4 text-[#888178]">{tx.date}</td>
                            <td className="py-3.5 px-4 text-right">
                              <span className={`font-bold px-2.5 py-1 rounded text-[10px] ${
                                tx.isDemo
                                  ? "bg-amber-100 text-amber-800 border border-amber-300"
                                  : tx.status === "Active" || tx.status === "Approved & Active"
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                  : tx.status === "Revoked"
                                  ? "bg-red-100 text-red-800 border border-red-300"
                                  : "bg-amber-100 text-amber-800 border border-amber-300 animate-pulse"
                              }`}>
                                {tx.isDemo ? "Simulated Demo" : (tx.status || "Pending")}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-[#888178] italic">
                            No Pro subscription transactions yet. Click "Pay ₹499 via Razorpay" above to start.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
          </div>
        )}
      </main>
    </div>

    {/* Delete Account Confirmation Dialog */}
    <DeleteAccountDialog
      open={deleteDialogOpen}
      onOpenChange={setDeleteDialogOpen}
      onConfirm={handleDeleteAccountConfirmed}
      loading={deleteLoading}
    />

    {/* Clear Broadcast Logs Confirmation Dialog */}
    <AlertDialog open={clearLogsDialogOpen} onOpenChange={setClearLogsDialogOpen}>
      <AlertDialogContent className="bg-white border border-[#E8E2D9] text-[#22201E]">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5 text-red-600" />
            </div>
            <AlertDialogTitle className="font-serif text-lg text-[#22201E]">Clear All Broadcast Logs?</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-xs text-[#888178]">
            Are you sure you want to delete all WhatsApp message broadcast logs? This will remove log history from your dashboard permanently. Your active WhatsApp session and connection will not be affected.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-6 flex items-center gap-3">
          <AlertDialogCancel disabled={waClearingLogs} className="text-xs px-4 py-2 bg-white border border-[#E8E2D9] hover:bg-gray-50 text-[#22201E] rounded transition-colors">
            Cancel
          </AlertDialogCancel>
          <button
            type="button"
            onClick={handleClearWaLogsConfirmed}
            disabled={waClearingLogs}
            className="inline-flex items-center justify-center rounded px-4 py-2 text-xs font-bold uppercase tracking-wider bg-red-600 hover:bg-red-700 text-white transition-all disabled:opacity-50 gap-1.5"
          >
            {waClearingLogs ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Clearing...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Clear Logs</span>
              </>
            )}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

    {/* Search & Select Contacts Modal */}
    <AlertDialog
      open={waContactsDialogOpen}
      onOpenChange={(open) => {
        setWaContactsDialogOpen(open);
        if (!open) {
          setWaContactsSearch("");
        }
      }}
    >
      <AlertDialogContent className="bg-white border border-[#E8E2D9] text-[#22201E] max-w-2xl max-h-[88vh] flex flex-col p-4 sm:p-6">
        <AlertDialogHeader>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-green-50 border border-green-200 flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <AlertDialogTitle className="font-serif text-base sm:text-lg text-[#22201E] text-left">Search &amp; Select Contacts</AlertDialogTitle>
                <p className="text-[11px] text-[#888178]">Search your live WhatsApp contacts or invitation RSVPs and add them with one click.</p>
              </div>
            </div>
          </div>
        </AlertDialogHeader>

        {/* Tabs: WhatsApp Contacts vs RSVPs */}
        <div className="flex items-center gap-2 border-b border-[#E8E2D9] mt-3 pb-2">
          <button
            type="button"
            onClick={() => setWaContactsTab("whatsapp")}
            className={`px-3 py-1.5 text-xs font-bold rounded transition-colors flex items-center gap-1.5 ${
              waContactsTab === "whatsapp"
                ? "bg-green-600 text-white shadow-xs"
                : "bg-[#FAF8F5] text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Phone className="w-3 h-3" />
            <span>WhatsApp Contacts ({waContactsList.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setWaContactsTab("rsvps")}
            className={`px-3 py-1.5 text-xs font-bold rounded transition-colors flex items-center gap-1.5 ${
              waContactsTab === "rsvps"
                ? "bg-green-600 text-white shadow-xs"
                : "bg-[#FAF8F5] text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Users className="w-3 h-3" />
            <span>Confirmed RSVPs ({rsvps.length})</span>
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="relative mt-3">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={waContactsSearch}
            onChange={(e) => setWaContactsSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
            placeholder="Search by contact name, phone number or email..."
            className="w-full bg-[#FAF8F5] border border-[#E8E2D9] pl-9 pr-8 py-2 rounded text-xs focus:outline-none focus:border-green-600 text-gray-800"
          />
          {waContactsSearch && (
            <button
              type="button"
              onClick={() => setWaContactsSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600 font-bold"
            >
              ✕
            </button>
          )}
        </div>

        {/* Scrollable List of Contacts / RSVPs */}
        <div className="flex-1 overflow-y-auto min-h-[220px] max-h-[350px] border border-[#E8E2D9] rounded mt-3 p-2 space-y-1.5 bg-[#FAF8F5]">
          {waContactsLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500 gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-green-600" />
              <p className="text-xs font-medium">Fetching contacts from your WhatsApp session...</p>
            </div>
          ) : waContactsTab === "whatsapp" ? (
            filteredWaContacts.length > 0 ? (
              <>
                <div className="flex items-center justify-between pb-1.5 px-1 border-b border-[#E8E2D9] text-[11px] font-bold text-[#888178]">
                  <span>Showing {filteredWaContacts.length} contacts</span>
                  <button
                    type="button"
                    onClick={() => {
                      const allNums = filteredWaContacts
                        .map((c) => (c.number ? c.number.replace(/[^0-9]/g, "") : ""))
                        .filter(Boolean);
                      const allSelected = allNums.every((n) => waSelectedContacts.includes(n));
                      if (allSelected) {
                        setWaSelectedContacts((prev) => prev.filter((p) => !allNums.includes(p)));
                      } else {
                        setWaSelectedContacts((prev) => Array.from(new Set([...prev, ...allNums])));
                      }
                    }}
                    className="text-green-700 hover:underline"
                  >
                    {filteredWaContacts.every((c) =>
                      c.number && waSelectedContacts.includes(c.number.replace(/[^0-9]/g, ""))
                    ) && filteredWaContacts.length > 0
                      ? "Deselect All Shown"
                      : "Select All Shown"}
                  </button>
                </div>
                {filteredWaContacts.map((contact, idx) => {
                  const cleanedNum = contact.number ? contact.number.replace(/[^0-9]/g, "") : "";
                  const isSelected = cleanedNum && waSelectedContacts.includes(cleanedNum);
                  const displayName = contact.name || contact.pushName || "Unnamed Contact";
                  return (
                    <div
                      key={`${contact.id || "wa"}-${idx}`}
                      onClick={() => {
                        if (!cleanedNum) return;
                        if (waPickerMode === "single-guest") {
                          handlePickSingleWaContact(displayName, cleanedNum);
                        } else {
                          toggleSelectContact(cleanedNum);
                        }
                      }}
                      className={`flex items-center justify-between p-2 rounded border cursor-pointer transition-all ${
                        isSelected && waPickerMode === "broadcast"
                          ? "bg-green-50 border-green-400 shadow-2xs"
                          : "bg-white border-transparent hover:border-[#E8E2D9]"
                      }`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        {waPickerMode === "broadcast" && (
                          <input
                            type="checkbox"
                            checked={!!isSelected}
                            onChange={() => {}}
                            className="w-4 h-4 rounded text-green-600 focus:ring-green-500 border-gray-300 pointer-events-none shrink-0"
                          />
                        )}
                        {contact.profilePicUrl ? (
                          <img
                            src={contact.profilePicUrl}
                            alt={displayName}
                            className="w-8 h-8 rounded-full object-cover border border-gray-200 shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#E8E2D9] flex items-center justify-center text-[11px] font-bold text-gray-700 shrink-0">
                            {displayName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="truncate">
                          <p className="font-bold text-xs text-[#22201E] truncate">{displayName}</p>
                          <p className="text-[10px] text-[#888178]">+{contact.number || contact.id?.split("@")[0]}</p>
                        </div>
                      </div>
                      <span className="text-[10px] bg-gray-100 text-gray-600 font-semibold px-2 py-0.5 rounded shrink-0">
                        {contact.isMyContact ? "Saved Contact" : "WhatsApp"}
                      </span>
                    </div>
                  );
                })}
              </>
            ) : (
              <div className="text-center py-10 text-gray-500">
                <Phone className="w-8 h-8 mx-auto mb-2 opacity-30 text-green-600" />
                <p className="text-xs font-semibold">No contacts matched "{waContactsSearch}"</p>
                {waContactsList.length === 0 && (
                  <div className="mt-3">
                    <p className="text-[11px] text-[#888178] max-w-sm mx-auto">
                      Your WhatsApp session might be running in a minimal mode or sync is ongoing. You can still pick directly from your Confirmed RSVPs!
                    </p>
                    <button
                      type="button"
                      onClick={fetchWaContacts}
                      className="mt-2.5 text-xs text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 px-3 py-1 rounded font-bold inline-flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> Refresh Contacts
                    </button>
                  </div>
                )}
              </div>
            )
          ) : filteredRsvpContacts.length > 0 ? (
            <>
              <div className="flex items-center justify-between pb-1.5 px-1 border-b border-[#E8E2D9] text-[11px] font-bold text-[#888178]">
                <span>Showing {filteredRsvpContacts.length} RSVP guests</span>
                <button
                  type="button"
                  onClick={() => {
                    const allNums = filteredRsvpContacts
                      .map((r) => (r.phone ? r.phone.replace(/[^0-9]/g, "") : ""))
                      .filter(Boolean);
                    const allSelected = allNums.every((n) => waSelectedContacts.includes(n));
                    if (allSelected) {
                      setWaSelectedContacts((prev) => prev.filter((p) => !allNums.includes(p)));
                    } else {
                      setWaSelectedContacts((prev) => Array.from(new Set([...prev, ...allNums])));
                    }
                  }}
                  className="text-green-700 hover:underline"
                >
                  {filteredRsvpContacts.every((r) =>
                    r.phone && waSelectedContacts.includes(r.phone.replace(/[^0-9]/g, ""))
                  ) && filteredRsvpContacts.length > 0
                    ? "Deselect All Shown"
                    : "Select All Shown"}
                </button>
              </div>
              {filteredRsvpContacts.map((rsvp, idx) => {
                const cleanedNum = rsvp.phone ? rsvp.phone.replace(/[^0-9]/g, "") : "";
                const isSelected = cleanedNum && waSelectedContacts.includes(cleanedNum);
                return (
                  <div
                    key={`${rsvp.id || "rsvp"}-${idx}`}
                    onClick={() => {
                      if (!cleanedNum) return;
                      if (waPickerMode === "single-guest") {
                        handlePickSingleWaContact(rsvp.guestName || "Guest", cleanedNum);
                      } else {
                        toggleSelectContact(cleanedNum);
                      }
                    }}
                    className={`flex items-center justify-between p-2 rounded border cursor-pointer transition-all ${
                      isSelected && waPickerMode === "broadcast"
                        ? "bg-green-50 border-green-400 shadow-2xs"
                        : "bg-white border-transparent hover:border-[#E8E2D9]"
                    }`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      {waPickerMode === "broadcast" && (
                        <input
                          type="checkbox"
                          checked={!!isSelected}
                          disabled={!cleanedNum}
                          onChange={() => {}}
                          className="w-4 h-4 rounded text-green-600 focus:ring-green-500 border-gray-300 pointer-events-none shrink-0"
                        />
                      )}
                      <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0">
                        {(rsvp.guestName || "G").charAt(0).toUpperCase()}
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs text-[#22201E] truncate">{rsvp.guestName || "Unnamed Guest"}</p>
                        <p className="text-[10px] text-[#888178]">
                          {rsvp.phone ? `+${cleanedNum}` : "No phone number recorded"} {rsvp.email && `• ${rsvp.email}`}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded shrink-0">
                      {rsvp.attendance || "RSVP"}
                    </span>
                  </div>
                );
              })}
            </>
          ) : (
            <div className="text-center py-10 text-gray-500">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-30 text-amber-600" />
              <p className="text-xs font-semibold">No RSVPs matched "{waContactsSearch}"</p>
            </div>
          )}
        </div>

        <AlertDialogFooter className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#E8E2D9] pt-3">
          <div className="text-xs text-gray-600 font-bold self-start sm:self-center">
            {waPickerMode === "single-guest"
              ? "Click any contact to fill Guest Name & WhatsApp Mobile"
              : `${waSelectedContacts.length} ${waSelectedContacts.length === 1 ? "contact" : "contacts"} selected`}
          </div>
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => {
                setWaContactsSearch("");
                setWaContactsDialogOpen(false);
              }}
              className="text-xs px-4 py-2 bg-white border border-[#E8E2D9] hover:bg-gray-50 text-[#22201E] rounded transition-colors font-medium"
            >
              Cancel
            </button>
            {waPickerMode === "broadcast" && (
              <button
                type="button"
                onClick={handleAddSelectedContactsToBroadcast}
                disabled={waSelectedContacts.length === 0}
                className="inline-flex items-center justify-center rounded px-4 py-2 text-xs font-bold uppercase tracking-wider bg-green-600 hover:bg-green-700 text-white transition-all disabled:opacity-50 gap-1.5"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Add Selected ({waSelectedContacts.length})</span>
              </button>
            )}
          </div>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
