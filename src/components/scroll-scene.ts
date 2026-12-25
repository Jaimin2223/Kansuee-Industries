"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { useLayoutEffect, type RefObject } from "react";

/**
 * Runs one scrubbed GSAP timeline for a section. `build` must live outside the
 * component so the scene is only rebuilt when the motion preference changes.
 */
export function useScrollScene<T extends HTMLElement>(
  ref: RefObject<T | null>,
  reduceMotion: boolean,
  build: (root: T) => gsap.core.Timeline,
) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    let timeline: gsap.core.Timeline | undefined;
    const scene = gsap.context(() => { timeline = build(root); }, root);

    // Sections above can change height (product tabs, late images). Re-measure
    // this scene only, so the hero's own trigger is never disturbed.
    const layout = new ResizeObserver(() => timeline?.scrollTrigger?.refresh());
    layout.observe(document.body);
    return () => {
      layout.disconnect();
      scene.revert();
    };
  }, [ref, reduceMotion, build]);
}
