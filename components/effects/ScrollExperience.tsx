"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Top hairline scroll progress bar that smoothly tracks reading progress
 * down the wedding invitation.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-50 pointer-events-none bg-gradient-to-r from-[#D4AF37]/75 via-[#F6DC86] to-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.45)]"
    />
  );
}

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
}

/**
 * Editorial scroll-triggered reveal wrapper for cards, sections, and gallery items.
 */
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  yOffset = 28,
  direction = "up",
}: ScrollRevealProps) {
  const initialOffset =
    direction === "up"
      ? { y: yOffset, x: 0 }
      : direction === "down"
      ? { y: -yOffset, x: 0 }
      : direction === "left"
      ? { x: yOffset, y: 0 }
      : direction === "right"
      ? { x: -yOffset, y: 0 }
      : { x: 0, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.7,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ScrollTimelineProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Scroll-driven vertical timeline track: draws a luminous gold line downward
 * as the guest scrolls through the couple's relationship milestones.
 */
export function ScrollTimelineTrack({ children, className = "" }: ScrollTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 55%"],
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  const glowOpacity = useTransform(scrollYProgress, [0, 0.1, 1], [0.25, 1, 1]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Static muted track */}
      <div
        aria-hidden="true"
        className="absolute left-0 top-0 bottom-0 w-[2px] bg-current/15"
      />
      {/* Scroll-drawn gold line */}
      <motion.div
        aria-hidden="true"
        style={{ scaleY, opacity: glowOpacity }}
        className="absolute left-0 top-0 bottom-0 w-[2px] origin-top bg-gradient-to-b from-[#D4AF37] via-[#F2D16B] to-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.5)]"
      />
      {children}
    </div>
  );
}
