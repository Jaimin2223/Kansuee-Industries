"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { MotionValue } from "motion/react";
import { siteAssets } from "@/data/site-assets";
import { factoryFilmPoster, ScrollFilm } from "./scroll-film";

const sources = {
  desktop: "/assets/figma/hero-manufacturing-scrub-wide.mp4",
  mobile: "/assets/figma/hero-manufacturing-scrub-compact.mp4",
};
const FINAL_FRAME = "/assets/figma/hero-frames/final.webp";
const HALF_FRAME = 1 / 48; // The seek-optimized videos retain the source's 24 fps.
const mediaClass = "absolute inset-0 h-full w-full origin-top-left scale-[1.15] object-cover object-left-top";

export function PinnedFactoryFilm({ children, progress, reduceMotion }: {
  children: ReactNode;
  progress: MotionValue<number>;
  reduceMotion: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const playerRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [decoderFailed, setDecoderFailed] = useState(false);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const player = playerRef.current;
    const canvas = canvasRef.current;
    if (!track || !stage || !player || !canvas || reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const compact = matchMedia("(max-width: 767px)").matches;
    const context = canvas.getContext("2d", { alpha: false });
    const finalFrame = new Image();
    const scrub = { progress: 0 };
    let pendingFrame = 0;
    let desiredProgress = 0;
    let finalReady = false;
    let finalShown = false;
    let usingOriginal = false;
    let mediaFailed = false;

    canvas.width = compact ? 768 : 1280;
    canvas.height = compact ? 432 : 720;

    function paint(source: CanvasImageSource) {
      if (!context) return;
      context.drawImage(source, 0, 0, canvas!.width, canvas!.height);
      canvas!.style.visibility = "visible";
    }

    function paintVideo(value: number) {
      paint(player!);
      progress.set(value);
    }

    function showFinalFrame() {
      if (desiredProgress !== 1 || !finalReady || finalShown) return;
      paint(finalFrame);
      finalShown = true;
      progress.set(1);
    }

    function requestSeek() {
      if (!mediaFailed && !pendingFrame) pendingFrame = requestAnimationFrame(seek);
    }

    function seek() {
      pendingFrame = 0;
      const video = player!;
      if (video.seeking || video.readyState < HTMLMediaElement.HAVE_METADATA || !Number.isFinite(video.duration)) return;
      const targetTime = desiredProgress * video.duration;
      const tolerance = desiredProgress === 0 || desiredProgress === 1 ? 0.001 : HALF_FRAME;
      if (Math.abs(video.currentTime - targetTime) >= tolerance) video.currentTime = targetTime;
      else if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && !finalShown) paintVideo(desiredProgress);
    }

    function sync(value: number) {
      desiredProgress = Math.max(0, Math.min(1, value));
      if (desiredProgress < 1) finalShown = false;
      showFinalFrame();
      if (mediaFailed) progress.set(desiredProgress);
      if (desiredProgress > 0 && player!.preload !== "auto") player!.preload = "auto";
      requestSeek();
    }

    function onDecodedFrame() {
      const video = player!;
      // Keep the copy with the displayed frame if the decoder is catching up.
      if (!finalShown && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.duration > 0) {
        paintVideo(Math.min(1, video.currentTime / video.duration));
      }
      // Coalesce scroll events while the decoder seeks. On completion, move
      // straight to the newest target rather than running through old seeks.
      requestSeek();
    }

    function onError() {
      if (!usingOriginal) {
        usingOriginal = true;
        player!.src = siteAssets.heroVideo;
        player!.load();
        return;
      }
      mediaFailed = true;
      progress.set(desiredProgress);
      setDecoderFailed(true);
    }

    finalFrame.onload = () => {
      finalReady = true;
      showFinalFrame();
    };
    finalFrame.fetchPriority = "high";
    finalFrame.src = FINAL_FRAME;
    player.addEventListener("loadedmetadata", requestSeek);
    player.addEventListener("loadeddata", onDecodedFrame);
    player.addEventListener("seeked", onDecodedFrame);
    player.addEventListener("error", onError);
    player.src = compact ? sources.mobile : sources.desktop;

    gsap.registerPlugin(ScrollTrigger);
    const animations = gsap.context(() => {
      // CSS sticky protects the prerendered layout until GSAP takes over.
      gsap.set(stage, { position: "relative" });
      gsap.fromTo(scrub, { progress: 0 }, {
        progress: 1,
        ease: "none",
        onUpdate: () => sync(scrub.progress),
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${parseFloat(getComputedStyle(track).paddingBottom)}`,
          pin: true,
          pinSpacing: false, // The server-rendered track already reserves the distance.
          scrub: true,
          invalidateOnRefresh: true,
          onRefresh: (trigger) => sync(trigger.progress),
        },
      });
    }, track);

    return () => {
      animations.revert();
      cancelAnimationFrame(pendingFrame);
      finalFrame.onload = null;
      player.removeEventListener("loadedmetadata", requestSeek);
      player.removeEventListener("loadeddata", onDecodedFrame);
      player.removeEventListener("seeked", onDecodedFrame);
      player.removeEventListener("error", onError);
      player.removeAttribute("src");
      player.preload = "metadata";
      player.load();
      canvas.style.visibility = "hidden";
      progress.set(0);
    };
  }, [progress, reduceMotion]);

  return (
    <div ref={trackRef} className="relative motion-safe:pb-[220svh] md:motion-safe:pb-[250svh] lg:motion-safe:pb-[290svh]">
      <section id="home" ref={stageRef} className="relative top-0 h-screen min-h-[360px] overflow-hidden motion-safe:sticky supports-[height:100dvh]:h-[100dvh]">
        <div className="absolute inset-0">
          <video
            ref={playerRef}
            muted
            playsInline
            preload="metadata"
            poster={factoryFilmPoster}
            aria-label="Kansuee adhesive tape manufacturing"
            className={mediaClass}
          />
          <canvas ref={canvasRef} aria-hidden="true" className={mediaClass} style={{ visibility: "hidden" }} />
          {decoderFailed && !reduceMotion && <ScrollFilm progress={progress} className={mediaClass} />}
        </div>
        {children}
      </section>
    </div>
  );
}
