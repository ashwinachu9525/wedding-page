"use client";

import React, { useEffect, useState } from "react";

export type AdsterraVariant =
  | "leaderboard"     // 728x90
  | "banner"          // 468x60
  | "mobile"          // 320x50
  | "rectangle"       // 300x250
  | "skyscraper"      // 160x300
  | "wide-skyscraper"; // 160x600

interface AdBannerProps {
  slot?: "landing" | "admin" | "footer" | "sidebar";
  variant?: AdsterraVariant;
  className?: string;
}

interface AdsterraUnit {
  key: string;
  width: number;
  height: number;
}

const ADSTERRA_UNITS: Record<AdsterraVariant, AdsterraUnit> = {
  banner: {
    key: "48dbdaf183ea1077e7cebcfcb2ea22f6",
    width: 468,
    height: 60,
  },
  skyscraper: {
    key: "97aa0390c9ae4585d2017f099eadf4c7",
    width: 160,
    height: 300,
  },
  mobile: {
    key: "656b24220efcab6a41bd19d2f730b363",
    width: 320,
    height: 50,
  },
  "wide-skyscraper": {
    key: "b3563c7365195a65890601c83c36655c",
    width: 160,
    height: 600,
  },
  rectangle: {
    key: "d506b30f5f5c516dd636d9931c837f09",
    width: 300,
    height: 250,
  },
  leaderboard: {
    key: "14cd80a61afc6576c8d0f48ea669f1cc",
    width: 728,
    height: 90,
  },
};

function getResponsiveUnit(
  slot: AdBannerProps["slot"],
  viewportWidth: number,
  explicitVariant?: AdsterraVariant
): AdsterraUnit {
  if (explicitVariant && ADSTERRA_UNITS[explicitVariant]) {
    return ADSTERRA_UNITS[explicitVariant];
  }

  // Mobile (< 640px): only mobile-sized units
  if (viewportWidth < 640) {
    return slot === "sidebar" ? ADSTERRA_UNITS.rectangle : ADSTERRA_UNITS.mobile;
  }

  // Tablet (640px - 1023px): tablet-sized units
  if (viewportWidth < 1024) {
    return slot === "sidebar" ? ADSTERRA_UNITS.skyscraper : ADSTERRA_UNITS.banner;
  }

  // Desktop (>= 1024px): full desktop units
  return slot === "sidebar" ? ADSTERRA_UNITS["wide-skyscraper"] : ADSTERRA_UNITS.leaderboard;
}

export default function AdBanner({ slot = "landing", variant, className = "" }: AdBannerProps) {
  const [isPro, setIsPro] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(true);
  const [unit, setUnit] = useState<AdsterraUnit | null>(null);

  useEffect(() => {
    try {
      const userStr = sessionStorage.getItem("vivaha_user");
      if (userStr) {
        const u = JSON.parse(userStr);
        if (u.plan === "PRO" || u.isPro === true) {
          setIsPro(true);
          return;
        }
      }

      const globalAdConfig = localStorage.getItem("vivaha_global_ad_config");
      if (globalAdConfig) {
        const parsed = JSON.parse(globalAdConfig);
        if (parsed.enabled === false) {
          setAdsEnabled(false);
          return;
        }
      }
    } catch {}

    const updateUnit = () => {
      const next = getResponsiveUnit(slot, window.innerWidth, variant);
      setUnit((prev) => (prev?.key === next.key ? prev : next));
    };

    updateUnit();
    window.addEventListener("resize", updateUnit);
    return () => window.removeEventListener("resize", updateUnit);
  }, [slot, variant]);

  if (isPro || !adsEnabled || !unit) return null;

  const srcDoc = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body { margin: 0; padding: 0; overflow: hidden; background: transparent; display: flex; justify-content: center; align-items: center; width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <script>
      atOptions = {
        'key' : '${unit.key}',
        'format' : 'iframe',
        'height' : ${unit.height},
        'width' : ${unit.width},
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="https://bauval.org/22/${unit.key}"></script>
  </body>
</html>`;

  return (
    <div
      className={`w-full flex flex-col items-center justify-center overflow-hidden py-2 ${className}`}
      aria-label="Advertisement"
    >
      <p className="text-[9px] text-gray-400 text-center pb-1 uppercase tracking-widest">
        Advertisement
      </p>
      <iframe
        key={`${unit.key}-${unit.width}x${unit.height}`}
        title={`Adsterra-${unit.width}x${unit.height}`}
        srcDoc={srcDoc}
        width={unit.width}
        height={unit.height}
        scrolling="no"
        frameBorder="0"
        style={{
          border: "none",
          overflow: "hidden",
          maxWidth: "100%",
          width: `${unit.width}px`,
          height: `${unit.height}px`,
        }}
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
      />
    </div>
  );
}
