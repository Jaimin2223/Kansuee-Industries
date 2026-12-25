"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";

// These atlases contain 108 sampled frames from hero-manufacturing.mp4.
const DIRECTORY = "/assets/figma/hero-frames";
const FRAME_COUNT = 108;
const COLUMNS = 3;
const FRAMES_PER_SHEET = 9;
const SHEET_COUNT = FRAME_COUNT / FRAMES_PER_SHEET;
const PROFILES = {
  desktop: { width: 1152, height: 648 },
  mobile: { width: 768, height: 432 },
};

export const factoryFilmPoster = `${DIRECTORY}/poster.webp`;

export function ScrollFilm({ progress, className }: { progress: MotionValue<number>; className: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !context) return;

    const profile = window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
    const { width, height } = PROFILES[profile];
    const decoded = new Map<number, HTMLImageElement>();
    const requested = new Map<number, HTMLImageElement>();
    const failed = new Set<number>();
    let drawId = 0;
    let disposed = false;
    let previous = "";
    canvas.width = width;
    canvas.height = height;

    function schedule() {
      if (!disposed && !drawId) drawId = requestAnimationFrame(draw);
    }

    function requestSheet(sheet: number, urgent: boolean) {
      if (sheet < 0 || sheet >= SHEET_COUNT || decoded.has(sheet) || requested.has(sheet) || failed.has(sheet)) return;
      const image = new Image();
      image.decoding = "async";
      image.fetchPriority = urgent ? "high" : "low";
      requested.set(sheet, image);
      image.src = `${DIRECTORY}/${profile}-${sheet}.webp`;
      void image.decode().then(() => {
        if (disposed || requested.get(sheet) !== image) return;
        requested.delete(sheet);
        decoded.set(sheet, image);
        schedule();
      }).catch(() => {
        if (disposed || requested.get(sheet) !== image) return;
        requested.delete(sheet);
        failed.add(sheet);
      });
    }

    function paint(image: HTMLImageElement, frame: number, opacity: number) {
      const tile = frame % FRAMES_PER_SHEET;
      const x = (tile % COLUMNS) * width;
      const y = Math.floor(tile / COLUMNS) * height;
      context!.globalAlpha = opacity;
      context!.drawImage(image, x, y, width, height, 0, 0, width, height);
    }

    function draw() {
      drawId = 0;
      const position = Math.max(0, Math.min(1, progress.get())) * (FRAME_COUNT - 1);
      const frame = Math.floor(position);
      const nextFrame = Math.min(FRAME_COUNT - 1, frame + 1);
      const sheet = Math.floor(frame / FRAMES_PER_SHEET);
      const nextSheet = Math.floor(nextFrame / FRAMES_PER_SHEET);

      // Decode only the active sheet and its neighbors. A seek keeps the last
      // painted frame on screen until the requested sheet is ready.
      for (const [index, image] of requested) {
        if (Math.abs(index - sheet) <= 1) continue;
        requested.delete(index);
        image.removeAttribute("src");
      }
      for (const index of decoded.keys()) {
        if (Math.abs(index - sheet) > 1) decoded.delete(index);
      }
      requestSheet(sheet, true);
      if (decoded.has(sheet)) {
        requestSheet(sheet + 1, nextSheet !== sheet);
        requestSheet(sheet - 1, false);
      }

      const current = decoded.get(sheet);
      if (!current) return;
      const next = decoded.get(nextSheet);
      const blend = next && nextFrame !== frame ? Math.round((position - frame) * 16) / 16 : 0;
      const key = `${frame}:${blend}`;
      if (key === previous) return;
      previous = key;
      paint(current, frame, 1);
      if (next && blend > 0) paint(next, nextFrame, blend);
      canvas!.style.visibility = "visible";
    }

    const unsubscribe = progress.on("change", schedule);
    schedule();
    return () => {
      disposed = true;
      unsubscribe();
      cancelAnimationFrame(drawId);
      for (const image of requested.values()) image.removeAttribute("src");
      requested.clear();
      decoded.clear();
    };
  }, [progress]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} style={{ visibility: "hidden" }} />;
}
