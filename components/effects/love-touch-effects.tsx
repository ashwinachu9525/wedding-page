"use client";

import React, { useEffect, useRef, useState } from "react";

export type LoveTouchIntensity = "gentle" | "medium" | "celebration";

interface LoveTouchEffectsProps {
  enabled: boolean;
  emojis?: string;
  intensity?: LoveTouchIntensity | string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  emoji: string;
  dx: number;
  peakY: number;
  endY: number;
  rot: number;
  scale: number;
  duration: number;
}

const INTENSITY_CONFIG: Record<
  LoveTouchIntensity,
  { intervalMs: number; tapBurst: number; moveBurst: number; maxParticles: number }
> = {
  gentle: { intervalMs: 110, tapBurst: 10, moveBurst: 3, maxParticles: 45 },
  medium: { intervalMs: 75, tapBurst: 18, moveBurst: 5, maxParticles: 75 },
  celebration: { intervalMs: 50, tapBurst: 28, moveBurst: 8, maxParticles: 110 },
};

const DEFAULT_EMOJIS = ["❤️", "💕", "✨", "🌸"];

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
  const [particles, setParticles] = useState<Particle[]>([]);
  const isPointerDownRef = useRef(false);
  const isScrollingRef = useRef(false);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSpawnRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number } | null>(null);
  const nextIdRef = useRef(1);
  const cleanupTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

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
    if (!enabled) {
      isPointerDownRef.current = false;
      pointerPosRef.current = null;
      return;
    }

    const spawnPopperBurst = (originX: number, originY: number, count: number, isInitialTap: boolean) => {
      const now = performance.now();
      if (!isInitialTap && now - lastSpawnRef.current < cfg.intervalMs) return;
      lastSpawnRef.current = now;

      const vw = typeof window !== "undefined" ? window.innerWidth : 400;
      const vh = typeof window !== "undefined" ? window.innerHeight : 800;

      const created: Particle[] = [];
      for (let i = 0; i < count; i++) {
        // Full-screen party-popper spread: shoot outward across the viewport width and arc upward then fall
        const spreadX = (Math.random() - 0.5) * Math.max(vw * 0.95, 360);
        const peakY = -(vh * (0.25 + Math.random() * 0.45));
        const endY = peakY + vh * (0.35 + Math.random() * 0.45);
        const rot = (Math.random() > 0.5 ? 1 : -1) * (140 + Math.random() * 320);
        const scale = 0.9 + Math.random() * 0.9;
        const duration = 1350 + Math.random() * 750;
        const emoji = emojiList[Math.floor(Math.random() * emojiList.length)];

        // On initial tap, launch both from the touch point AND from bottom-left / bottom-right popper cannons
        let startX = originX;
        let startY = originY;
        let dx = spreadX;
        if (isInitialTap && i % 3 === 1) {
          startX = vw * 0.08;
          startY = vh * 0.92;
          dx = vw * (0.15 + Math.random() * 0.7);
        } else if (isInitialTap && i % 3 === 2) {
          startX = vw * 0.92;
          startY = vh * 0.92;
          dx = -vw * (0.15 + Math.random() * 0.7);
        }

        created.push({
          id: nextIdRef.current++,
          x: startX,
          y: startY,
          emoji,
          dx,
          peakY,
          endY,
          rot,
          scale,
          duration,
        });
      }

      setParticles((prev) => {
        const combined = [...prev, ...created];
        return combined.length > cfg.maxParticles
          ? combined.slice(combined.length - cfg.maxParticles)
          : combined;
      });

      const maxDur = Math.max(...created.map((p) => p.duration));
      const ids = new Set(created.map((p) => p.id));
      const timer = setTimeout(() => {
        cleanupTimersRef.current.delete(timer);
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, maxDur + 60);
      cleanupTimersRef.current.add(timer);
    };

    const scheduleFrame = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (isPointerDownRef.current && !isScrollingRef.current && pointerPosRef.current) {
          spawnPopperBurst(pointerPosRef.current.x, pointerPosRef.current.y, cfg.moveBurst, false);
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
      spawnPopperBurst(e.clientX, e.clientY, cfg.tapBurst, true);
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

    const timers = cleanupTimersRef.current;
    return () => {
      stopImmediately();
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopImmediately);
      window.removeEventListener("pointercancel", stopImmediately);
      window.removeEventListener("scroll", handleScroll);
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, [enabled, cfg.intervalMs, cfg.tapBurst, cfg.moveBurst, cfg.maxParticles, emojis]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!enabled || particles.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden select-none"
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="love-touch-particle"
          style={
            {
              left: `${p.x}px`,
              top: `${p.y}px`,
              "--lt-dx": `${p.dx}px`,
              "--lt-peak-y": `${p.peakY}px`,
              "--lt-end-y": `${p.endY}px`,
              "--lt-rot": `${p.rot}deg`,
              "--lt-scale": p.scale,
              animationDuration: `${p.duration}ms`,
            } as React.CSSProperties
          }
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}
