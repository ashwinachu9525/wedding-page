"use client";

import React, { useEffect, useRef } from "react";
import confetti from "canvas-confetti";

export type LoveTouchIntensity = "gentle" | "medium" | "celebration";

interface LoveTouchEffectsProps {
  enabled: boolean;
  emojis?: string;
  intensity?: LoveTouchIntensity | string;
}

const INTENSITY_CONFIG: Record<
  LoveTouchIntensity,
  { intervalMs: number; tapCount: number; moveCount: number; spread: number; startVelocity: number }
> = {
  gentle: { intervalMs: 120, tapCount: 14, moveCount: 2, spread: 55, startVelocity: 24 },
  medium: { intervalMs: 85, tapCount: 26, moveCount: 3, spread: 70, startVelocity: 32 },
  celebration: { intervalMs: 60, tapCount: 42, moveCount: 5, spread: 90, startVelocity: 40 },
};

const DEFAULT_EMOJIS = ["❤️", "💕", "✨", "🌸"];
const LUXURY_COLORS = ["#D4AF37", "#F472B6", "#FB7185", "#FDE68A", "#FFFFFF"];

function parseEmojis(raw?: string): string[] {
  if (!raw || !raw.trim()) return DEFAULT_EMOJIS;
  const parts = raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : DEFAULT_EMOJIS;
}

export function LoveTouchEffects({
  enabled,
  emojis,
  intensity = "medium",
}: LoveTouchEffectsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const instanceRef = useRef<confetti.CreateTypes | null>(null);
  const isPointerDownRef = useRef(false);
  const isScrollingRef = useRef(false);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSpawnRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number } | null>(null);

  const emojiList = parseEmojis(emojis);
  const safeIntensity: LoveTouchIntensity =
    intensity === "gentle" || intensity === "celebration" ? intensity : "medium";
  const cfg = INTENSITY_CONFIG[safeIntensity];

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        "vivaha_love_touch_prefs",
        JSON.stringify({ enabled, emojis: emojiList.join(","), intensity: safeIntensity })
      );
    } catch {
      // ignore storage errors
    }
  }, [enabled, emojis, safeIntensity]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!enabled || !canvasRef.current) return;

    const myConfetti = confetti.create(canvasRef.current, {
      resize: true,
      useWorker: false,
    });
    instanceRef.current = myConfetti;

    // Pre-build high-DPI crisp shapes for the selected emojis
    const emojiShapes = emojiList.map((text) =>
      typeof confetti.shapeFromText === "function"
        ? confetti.shapeFromText({ text, scalar: 2.6 })
        : ("circle" as const)
    );

    const fireBurst = (clientX: number, clientY: number, isInitialTap: boolean) => {
      const now = performance.now();
      if (!isInitialTap && now - lastSpawnRef.current < cfg.intervalMs) return;
      lastSpawnRef.current = now;

      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const origin = {
        x: Math.min(0.98, Math.max(0.02, clientX / vw)),
        y: Math.min(0.98, Math.max(0.02, clientY / vh)),
      };

      const count = isInitialTap ? cfg.tapCount : cfg.moveCount;

      // Crisp vector confetti + stars
      myConfetti({
        particleCount: Math.max(1, Math.round(count * 0.65)),
        spread: cfg.spread,
        startVelocity: isInitialTap ? cfg.startVelocity : cfg.startVelocity * 0.55,
        origin,
        colors: LUXURY_COLORS,
        shapes: ["circle", "square", "star"],
        ticks: 130,
        gravity: 0.78,
        decay: 0.92,
        scalar: 0.95,
        disableForReducedMotion: true,
      });

      // High-DPI emoji shapes
      if (emojiShapes.length > 0) {
        myConfetti({
          particleCount: Math.max(1, Math.round(count * 0.35)),
          spread: cfg.spread * 0.9,
          startVelocity: isInitialTap ? cfg.startVelocity * 0.92 : cfg.startVelocity * 0.5,
          origin,
          shapes: emojiShapes,
          ticks: 120,
          gravity: 0.68,
          decay: 0.93,
          scalar: 1.4,
          disableForReducedMotion: true,
        });
      }
    };

    const scheduleFrame = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (isPointerDownRef.current && !isScrollingRef.current && pointerPosRef.current) {
          fireBurst(pointerPosRef.current.x, pointerPosRef.current.y, false);
        }
      });
    };

    const stopImmediately = () => {
      isPointerDownRef.current = false;
      pointerPosRef.current = null;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (isScrollingRef.current) return;
      isPointerDownRef.current = true;
      pointerPosRef.current = { x: e.clientX, y: e.clientY };
      fireBurst(e.clientX, e.clientY, true);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isPointerDownRef.current || isScrollingRef.current) return;
      pointerPosRef.current = { x: e.clientX, y: e.clientY };
      scheduleFrame();
    };

    const handleScroll = () => {
      isScrollingRef.current = true;
      stopImmediately();
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = setTimeout(() => {
        isScrollingRef.current = false;
      }, 180);
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", stopImmediately, { passive: true });
    window.addEventListener("pointercancel", stopImmediately, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      stopImmediately();
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopImmediately);
      window.removeEventListener("pointercancel", stopImmediately);
      window.removeEventListener("scroll", handleScroll);
      myConfetti.reset();
      instanceRef.current = null;
    };
  }, [enabled, cfg.intervalMs, cfg.tapCount, cfg.moveCount, cfg.spread, cfg.startVelocity, emojis]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-50"
    />
  );
}
