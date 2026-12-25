"use client";

import gsap from "gsap";
import Image from "next/image";
import { Eye, Target } from "lucide-react";
import { useRef } from "react";
import { siteAssets } from "@/data/site-assets";
import { useScrollScene } from "./scroll-scene";

const panels = [
  { icon: Target, title: "What Drives Us", text: "Delivering dependable adhesive solutions through quality, innovation and consistent performance. We look at how our customers pack, protect and present their goods, then focus on products that make that work simpler and more reliable." },
  { icon: Eye, title: "Our Commitment Ahead", text: "Building lasting partnerships and setting higher standards in the adhesive industry. We want to grow alongside our distributors and clients by listening closely, responding quickly and continuing to improve what we make." },
];

// The photo opens to full width, the camera pans along it, and each message
// arrives over the quiet end of the factory floor it belongs to.
function buildStory(track: HTMLElement) {
  const select = gsap.utils.selector(track);
  const [frame] = select<HTMLElement>("[data-frame]");
  const [photo] = select<HTMLElement>("[data-photo]");
  const [first, second] = select<HTMLElement>("[data-panel]");
  const parts = (panel: HTMLElement) => panel.querySelectorAll("[data-part]");

  return gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: track, start: "top 85%", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true },
  })
    .fromTo(frame, { clipPath: "inset(12% 7% 12% 7% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.3, ease: "power1.inOut" }, 0)
    .fromTo(photo, { scale: 1.12 }, { scale: 1, duration: 0.34, ease: "power1.out" }, 0)
    .fromTo(photo, { x: 0 }, { x: () => Math.min(0, frame.clientWidth - photo.offsetWidth), duration: 0.6, ease: "sine.inOut" }, 0.3)
    .fromTo(first, { xPercent: -30, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.1, ease: "power2.out" }, 0.28)
    .fromTo(parts(first), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.08, stagger: 0.02, ease: "power2.out" }, 0.31)
    .to(first, { xPercent: -30, opacity: 0, duration: 0.08, ease: "power2.in" }, 0.55)
    .fromTo(second, { xPercent: 30, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.1, ease: "power2.out" }, 0.68)
    .fromTo(parts(second), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.08, stagger: 0.02, ease: "power2.out" }, 0.71)
    .to({}, { duration: 0.08 }, 0.92);
}

function Panel({ index }: { index: number }) {
  const { icon: Icon, title, text } = panels[index];
  return (
    <div data-panel className={`mission-panel ${index === 0 ? "mission-panel-left" : "mission-panel-right"}`}>
      <Icon data-part size={34} strokeWidth={1.6} aria-hidden="true" />
      <h3 data-part className="display-font mt-5 text-[clamp(1.75rem,1.2rem+1.7vw,2.75rem)] leading-[1.1]">{title}</h3>
      <span data-part className="mt-5 block h-[3px] w-14 rounded-full bg-[var(--lime)]" />
      <p data-part className="mt-5 max-w-[30rem] text-[clamp(0.9375rem,0.85rem+0.3vw,1.125rem)] leading-[1.65] text-white/90">{text}</p>
    </div>
  );
}

export function MissionStory({ reduceMotion }: { reduceMotion: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useScrollScene(ref, reduceMotion, buildStory);

  return (
    <section ref={ref} id="mission" className="relative motion-safe:h-[260svh] lg:motion-safe:h-[300svh]">
      <div className="overflow-hidden motion-safe:sticky motion-safe:top-0 motion-safe:h-svh">
        <div data-frame className="overflow-hidden motion-safe:absolute motion-safe:inset-0">
          <Image
            data-photo
            src={siteAssets.mission}
            alt="Kansuee manufacturing equipment"
            width={1718}
            height={532}
            sizes="(max-width: 767px) 350vw, 180vw"
            className="object-cover motion-safe:h-full motion-safe:w-auto motion-safe:min-w-full motion-safe:max-w-none motion-safe:origin-left motion-reduce:h-auto motion-reduce:w-full"
          />
        </div>
        <div className="motion-reduce:grid motion-reduce:md:grid-cols-2">
          <div className="mission-slot left-0"><Panel index={0} /></div>
          <div className="mission-slot right-0"><Panel index={1} /></div>
        </div>
      </div>
    </section>
  );
}
