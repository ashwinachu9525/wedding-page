"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Languages } from "lucide-react";

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
  }
}

function setGoogTransCookie(value: string | null) {
  const hostname = window.location.hostname;
  if (value === null) {
    document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    if (hostname && hostname !== "localhost" && hostname !== "127.0.0.1") {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${hostname}`;
    }
    return;
  }
  document.cookie = `googtrans=${value}; path=/`;
  if (hostname && hostname !== "localhost" && hostname !== "127.0.0.1") {
    document.cookie = `googtrans=${value}; path=/; domain=.${hostname}`;
  }
}

export function MalayalamTranslator() {
  const [isMalayalam, setIsMalayalam] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadTranslateScript = useCallback(() => {
    return new Promise<void>((resolve) => {
      if (window.google?.translate?.TranslateElement) {
        if (!document.querySelector(".goog-te-combo")) {
          window.googleTranslateElementInit?.();
        }
        resolve();
        return;
      }

      window.googleTranslateElementInit = () => {
        const container = document.getElementById("google_translate_element");
        if (container && window.google?.translate?.TranslateElement) {
          container.innerHTML = "";
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "en",
              includedLanguages: "en,ml",
              autoDisplay: false,
            },
            "google_translate_element"
          );
        }
        resolve();
      };

      const existing = document.getElementById("google-translate-script");
      if (!existing) {
        const script = document.createElement("script");
        script.id = "google-translate-script";
        script.src =
          "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
        script.async = true;
        script.onerror = () => resolve();
        document.body.appendChild(script);
      }
    });
  }, []);

  const triggerCombo = useCallback((lang: "en" | "ml") => {
    return new Promise<boolean>((resolve) => {
      let attempts = 0;
      const timer = setInterval(() => {
        const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
        if (combo) {
          clearInterval(timer);
          combo.value = lang;
          combo.dispatchEvent(new Event("change", { bubbles: true }));
          resolve(true);
          return;
        }
        attempts += 1;
        if (attempts > 40) {
          clearInterval(timer);
          resolve(false);
        }
      }, 100);
    });
  }, []);

  useEffect(() => {
    const hasMl = document.cookie.includes("googtrans=/en/ml");
    if (hasMl) {
      setIsMalayalam(true);
      loadTranslateScript();
    }
  }, [loadTranslateScript]);

  const handleToggle = async () => {
    if (loading) return;
    setLoading(true);
    try {
      if (!isMalayalam) {
        setGoogTransCookie("/en/ml");
        await loadTranslateScript();
        await triggerCombo("ml");
        setIsMalayalam(true);
      } else {
        setGoogTransCookie(null);
        const switched = await triggerCombo("en");
        setIsMalayalam(false);
        if (!switched) {
          window.location.reload();
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div id="google_translate_element" className="hidden" aria-hidden="true" />
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        aria-label={isMalayalam ? "Switch language to English" : "Translate page to Malayalam"}
        title={isMalayalam ? "Switch to English" : "മലയാളത്തിലേക്ക് മാറ്റുക"}
        className="notranslate fixed bottom-4 left-4 z-50 bg-[#1F1D1A]/90 backdrop-blur-md text-[#FAF8F5] border border-[#D4AF37]/60 px-3 py-1.5 rounded-full shadow-lg text-xs font-medium flex items-center gap-1.5 hover:bg-[#2E2A25] hover:border-[#D4AF37] transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
      >
        <Languages className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
        <span>{loading ? "..." : isMalayalam ? "English" : "മലയാളം"}</span>
      </button>
    </>
  );
}
