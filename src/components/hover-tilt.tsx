"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { useReducedMotion } from "./site-shell";

// Product cards lean towards the pointer. Shared by the homepage and the product listings.
export function HoverTilt({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 180, damping: 22 });
  const rotateY = useSpring(y, { stiffness: 180, damping: 22 });
  function move(event: PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set(-((event.clientY - bounds.top) / bounds.height - 0.5) * 8);
    y.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 8);
  }
  function reset() { x.set(0); y.set(0); }
  return <motion.div className="h-full" onPointerMove={move} onPointerLeave={reset} style={reduce ? { transform: "none" } : { transformPerspective: 1100, rotateX, rotateY }}>{children}</motion.div>;
}
