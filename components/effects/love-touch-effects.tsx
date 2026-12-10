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
  dy: number;
  rot: number;
  scale: number;
  duration: number;
}

const INTENSITY_CONFIG: Record<LoveTouchIntensity, { intervalMs: number; burstCount: number; maxParticles: number }> = {
  gentle: { intervalMs: 95, burstCount: 1, maxParticles: 24 },
  medium: { intervalMs: 55, burstCount: 2, maxParticles: 36 },
  celebration: { intervalMs: 35, burstCount: 3, maxParticles: 50 },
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

  // Remember user's last seen preferences in localStorage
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

    const spawnParticlesAt = (x: number, y: number, count: number) => {
      const now = performance.now();
      if (now - lastSpawnRef.current < cfg.intervalMs) return;
      lastSpawnRef.current = now;

      const created: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spread = 24 + Math.random() * 52;
        const dx = Math.cos(angle) * spread;
        const dy = -(45 + Math.random() * 75); // burst outward & float upward
        const rot = (Math.random() - 0.5) * 90;
        const scale = 0.85 + Math.random() * 0.55;
        const duration = 850 + Math.random() * 400;
        const emoji = emojiList[Math.floor(Math.random() * emojiList.length)];
        created.push({
          id: nextIdRef.current++,
          x,
          y,
          emoji,
          dx,
          dy,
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
      }, maxDur + 50);
      cleanupTimersRef.current.add(timer);
    };

    const scheduleFrame = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (isPointerDownRef.current && !isScrollingRef.current && pointerPosRef.current) {
          spawnParticlesAt(pointerPosRef.current.x, pointerPosRef.current.y, cfg.burstCount);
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
      spawnParticlesAt(e.clientX, e.clientY, cfg.burstCount);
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
  }, [enabled, cfg.intervalMs, cfg.burstCount, cfg.maxParticles, emojis]); // eslint-disable-line react-hooks/exhaustive-deps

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
              "--lt-dy": `${p.dy}px`,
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
