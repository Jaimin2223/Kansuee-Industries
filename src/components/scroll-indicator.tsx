"use client";

import { ArrowDown } from "lucide-react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useState } from "react";

const END = 0.97; // From here the button turns into "back to top".
const IDLE_MS = 1600; // On phones it steps aside while the visitor reads.

export function ScrollIndicator({ ready, reduceMotion }: { ready: boolean; reduceMotion: boolean }) {
  const progress = useMotionValue(0);
  const smooth = useSpring(progress, { stiffness: 170, damping: 32, mass: 0.5, restDelta: 0.0005 });
  const percent = useTransform(progress, (value) => `${Math.round(value * 100)}%`);
  const [atEnd, setAtEnd] = useState(false);
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    let frame = 0;
    let timer = 0;

    // The real document position, independent of any pinned or scrubbed scene.
    function measure() {
      frame = 0;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const raw = distance > 0 ? window.scrollY / distance : 0;
      const value = distance - window.scrollY <= 1 ? 1 : Math.max(0, Math.min(1, raw));
      progress.set(value);
      setAtEnd(value >= END);
      setIdle(false);
      window.clearTimeout(timer);
      if (window.innerWidth < 768 && value > 0.01 && value < END) timer = window.setTimeout(() => setIdle(true), IDLE_MS);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const layout = new ResizeObserver(schedule); // Accordions and tabs change the page height.
    layout.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      layout.disconnect();
    };
  }, [progress]);

  function move() {
    const behavior = reduceMotion ? "instant" : "smooth";
    if (atEnd) window.scrollTo({ top: 0, behavior });
    else window.scrollBy({ top: window.innerHeight * 0.85, behavior });
  }

  const shown = ready && !idle;
  return (
    <motion.button
      type="button"
      onClick={move}
      aria-label={atEnd ? "Back to top" : "Scroll down"}
      className="scroll-indicator"
      initial={false}
      animate={shown ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 16, scale: 0.9 }}
      transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: shown ? "auto" : "none" }}
    >
      <svg viewBox="0 0 56 56" aria-hidden="true" className="absolute inset-0 -rotate-90">
        <circle cx="28" cy="28" r="25.5" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2.5" />
        <motion.circle cx="28" cy="28" r="25.5" fill="none" stroke="#bbd701" strokeWidth="2.5" style={{ pathLength: reduceMotion ? progress : smooth }} />
      </svg>
      <motion.span aria-hidden="true" className="scroll-indicator-value">{percent}</motion.span>
      <span aria-hidden="true" className="scroll-indicator-arrow" data-end={atEnd}><ArrowDown size={14} strokeWidth={2.5} /></span>
    </motion.button>
  );
}
