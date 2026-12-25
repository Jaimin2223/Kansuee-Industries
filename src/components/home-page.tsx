"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { animate, AnimatePresence, motion, MotionConfig, useInView, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import {
  ArrowRight,
  ChevronDown,
  Eye,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  Target,
  X,
} from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { siteAssets } from "@/data/site-assets";
import { PinnedFactoryFilm } from "./pinned-factory-film";
import type { TapeModel } from "./product-tape-preview";

const ProductTapePreview = dynamic(() => import("./product-tape-preview"), { ssr: false });

const navItems = ["Home", "About Us", "Products", "Industries Served", "Become a Distributor", "Private Labelling", "Gallery", "Contact Us"];

const stats = [
  ["10+", "Years Experience"],
  ["60,000+ MT", "Annual Manufacturing Capacity"],
  ["100+", "Product Variants"],
  ["5,000+", "Customers Served"],
  ["15+", "Industries Served"],
  ["25+", "Global Distribution Reach"],
];

function formatCounterValue(value: string, amount: number) {
  const roundedAmount = Math.round(amount);
  const formattedAmount = value.includes(",")
    ? roundedAmount.toLocaleString("en-US")
    : roundedAmount.toString();
  const suffix = value.replace(/[\d,]/g, "");

  return `${formattedAmount}${suffix}`;
}

function AnimatedCounter({ value, progress }: { value: string; progress: MotionValue<number> }) {
  const target = Number(value.replace(/\D/g, ""));
  const display = useTransform(progress, (fraction) => formatCounterValue(value, target * fraction));
  return <motion.span aria-label={value}>{display}</motion.span>;
}

const footerQuickLinks = [
  ["Home", "#home"],
  ["Become a Distributor", "#contact"],
  ["About Us", "#about"],
  ["Private Labelling", "#contact"],
  ["Our Brands / Products", "#products"],
  ["Global Presence", "#reach"],
  ["Industries Served", "#contact"],
  ["Contact Us", "#contact"],
] as const;

function YoutubeMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8zM9.75 15.57V8.43L15.84 12l-6.09 3.57z" />
    </svg>
  );
}

function LinkedinMark() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5C4.98 4.88 3.88 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.24 8.98h4.52V24H.24V8.98zM8.34 8.98h4.33v2.05h.06c.6-1.14 2.08-2.34 4.28-2.34 4.58 0 5.42 3.01 5.42 6.93V24h-4.52v-6.67c0-1.59-.03-3.64-2.22-3.64-2.22 0-2.56 1.73-2.56 3.52V24H8.34V8.98z" />
    </svg>
  );
}

function InstagramMark() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.35" cy="6.65" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookMark() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M14.2 22v-8.2h2.76l.41-3.2h-3.17V8.55c0-.93.26-1.56 1.59-1.56H17.5V4.14A22 22 0 0 0 14.9 4c-2.58 0-4.35 1.57-4.35 4.46v2.14H7.7v3.2h2.85V22h3.65z" />
    </svg>
  );
}

const footerSocials = [
  [YoutubeMark, "YouTube"],
  [LinkedinMark, "LinkedIn"],
  [InstagramMark, "Instagram"],
  [FacebookMark, "Facebook"],
] as const;

const motionQuery = "(prefers-reduced-motion: reduce)";
const ReducedMotion = createContext(false);
const useReducedMotion = () => useContext(ReducedMotion);
const prefersReducedMotion = () => window.matchMedia(motionQuery).matches;
const serverMotionPreference = () => false;

function subscribeToMotionPreference(update: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

const easeOut = [0.22, 1, 0.36, 1] as const;
const viewport = { once: true, margin: "0px 0px -12px 0px" } as const;
const settled = { opacity: 1, y: 0 };

// Keep section backgrounds and anchor positions fixed. Only the content enters.
function revealProps(reduce: boolean, delay = 0) {
  return {
    initial: { opacity: 0, y: 14 },
    animate: reduce ? settled : undefined,
    whileInView: settled,
    viewport,
    transition: reduce ? { duration: 0 } : { duration: 0.55, ease: easeOut, delay },
  };
}

function Reveal({ children, className, delay }: {
  children: ReactNode; className?: string; delay?: number;
}) {
  const reduce = useReducedMotion();
  return <motion.div className={className} {...revealProps(reduce, delay)}>{children}</motion.div>;
}

function ScrollHeading({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end 58%"] });
  const y = useTransform(scrollYProgress, [0, 1], [22, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [0.35, 1]);
  const clipPath = useTransform(scrollYProgress, [0, 0.85], ["inset(0% 0% 24% 0%)", "inset(-7% -1% -7% -1%)"]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y: reduce ? 0 : y, opacity: reduce ? 1 : opacity, clipPath: reduce ? "none" : clipPath }}>{children}</motion.div>
    </div>
  );
}

function Kicker({ children, centered = false }: { children: ReactNode; centered?: boolean }) {
  return (
    <div className={`mb-5 flex items-center gap-4 text-[12px] font-bold uppercase tracking-[0.24em] text-[var(--forest)] sm:text-sm ${centered ? "justify-center" : ""}`}>
      {children}
    </div>
  );
}

function Logo() {
  return (
    <a href="#home" aria-label="Kansuee home" className="group inline-flex items-center gap-3">
      <div className="relative h-[68px] w-[98px] overflow-hidden">
        <Image src={siteAssets.logo} alt="Kansuee" width={98} height={68} loading="eager" fetchPriority="high" className="h-full w-full object-contain transition-transform duration-500 motion-safe:group-hover:scale-105" />
      </div>
    </a>
  );
}

function Navbar({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    const onResize = () => { if (window.innerWidth >= 1024) setOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -110 }}
        animate={{ y: ready ? 0 : -110 }}
        transition={{ duration: reduce ? 0 : 0.7, ease: easeOut }}
        className={`fixed inset-x-0 top-0 z-50 h-[82px] border-b transition-[background-color,border-color,box-shadow] duration-500 ${scrolled ? "border-black/5 bg-[rgba(255,255,255,0.8)] shadow-[0_8px_40px_rgba(0,50,30,.08)]" : "border-transparent bg-[rgba(255,255,255,0.8)]"}`}
      >
        <div className="mx-auto flex h-full w-[min(calc(100%-3rem),1520px)] items-center justify-between gap-4 lg:w-[min(calc(100%-6rem),1520px)]">
          <Logo />
          <nav className="hidden items-center gap-4 lg:flex 2xl:gap-6" aria-label="Main navigation">
            {navItems.map((item, index) => (
              <motion.a
                key={item}
                initial={false}
                animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : -8 }}
                transition={reduce ? { duration: 0 } : { duration: 0.45, delay: ready ? index * 0.035 : 0 }}
                href={item === "Home" ? "#home" : item === "Products" ? "#products" : item === "Contact Us" ? "#contact" : item === "About Us" ? "#about" : "#contact"}
                className={`relative flex items-center gap-1 whitespace-nowrap py-3 text-[11px] font-bold transition-colors xl:text-[12px] 2xl:text-[13px] ${scrolled ? "text-[#141814] hover:text-[var(--forest)]" : "text-[#141814] hover:text-[var(--forest)]"} ${index === 0 ? "text-[var(--forest)] after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:bg-[var(--forest)]" : ""}`}
              >
                {item}
                {[1, 2, 3].includes(index) && <ChevronDown size={11} strokeWidth={2.5} />}
              </motion.a>
            ))}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <button aria-label="Search" className="flex h-10 w-[150px] items-center justify-end rounded-full border border-black/10 bg-white px-4 text-[#667069] transition hover:border-[var(--forest)] hover:text-[var(--forest)]">
              <Search size={17} />
            </button>
            <a href="tel:+919227740042" className="flex items-center gap-2.5 text-[#141814]">
              <span className="grid size-10 place-items-center rounded-full border border-black/10 bg-white"><Phone size={16} /></span>
              <span className="min-w-[96px] text-[9px] leading-4"><strong className="block text-[11px]">Call Us Today !</strong>+91 9227740042</span>
            </a>
          </div>
          <button onClick={() => setOpen(true)} aria-label="Open navigation" aria-expanded={open} className="grid size-11 place-items-center rounded-full bg-[var(--forest)] text-white lg:hidden"><Menu /></button>
        </div>
      </motion.header>
      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-modal="true" aria-label="Navigation" className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-[var(--forest-dark)] text-white lg:hidden" initial={{ clipPath: "circle(0% at 92% 5%)" }} animate={{ clipPath: "circle(150% at 92% 5%)" }} exit={{ clipPath: "circle(0% at 92% 5%)" }} transition={{ duration: reduce ? 0 : 0.7, ease: [0.76, 0, 0.24, 1] }}>
            <div className="flex min-h-full flex-col p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-10">
              <div className="flex shrink-0 items-center justify-between"><div onClick={() => setOpen(false)}><Logo /></div><button onClick={() => setOpen(false)} aria-label="Close navigation" className="grid size-12 place-items-center rounded-full bg-white text-black"><X /></button></div>
              <nav className="my-auto flex flex-col gap-1 py-3 sm:gap-2 sm:py-4">
                {navItems.map((item, index) => (
                  <motion.a
                    key={item}
                    href={item === "Home" ? "#home" : item === "Products" ? "#products" : item === "About Us" ? "#about" : "#contact"}
                    onClick={() => setOpen(false)}
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.32, delay: 0.08 + index * 0.04, ease: easeOut }}
                    className="display-font flex min-h-11 items-center border-b border-white/10 py-2 text-[21px] leading-tight sm:min-h-12 sm:text-2xl"
                  >
                    {item}
                  </motion.a>
                ))}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Hero copy timeline, as fractions of the film. Each beat clears before the
// next one enters, on the film's own cuts (0.264, 0.539, 0.731 and 0.867).
type HeroRange = readonly [start: number, end: number];
const heroBeats = {
  intro: { exit: [0.17, 0.235] },
  trust: { enter: [0.29, 0.35], exit: [0.46, 0.52] },
  quality: { enter: [0.555, 0.61], exit: [0.66, 0.715] },
  technology: { enter: [0.75, 0.81] },
} satisfies Record<string, { enter?: HeroRange; exit?: HeroRange }>;

// Symmetric, so scrolling back up plays the same movement in reverse.
const heroEase = (t: number) => t * t * (3 - 2 * t);
const heroStagger = 0.012;

function useHeroBeat(progress: MotionValue<number>, { enter, exit }: { enter?: HeroRange; exit?: HeroRange }, order = 0) {
  const reduce = useReducedMotion();
  const offset = order * heroStagger;
  const points = [...(enter ?? []), ...(exit ?? [])].map((point) => point + offset);
  const opacity = useTransform(progress, points, [...(enter ? [0, 1] : []), ...(exit ? [1, 0] : [])], { ease: heroEase });
  const y = useTransform(progress, points, [...(enter ? [24, 0] : []), ...(exit ? [0, -20] : [])], { ease: heroEase });
  return reduce ? { opacity: 1, y: 0 } : { opacity, y };
}

function HeroStatement({ progress, beat, lead, accent }: {
  progress: MotionValue<number>;
  beat: { enter?: HeroRange; exit?: HeroRange };
  lead: string;
  accent: string;
}) {
  const leadStyle = useHeroBeat(progress, beat);
  const accentStyle = useHeroBeat(progress, beat, 1);
  return (
    <p className="hero-title motion-safe:[grid-area:1/1] motion-reduce:text-xl">
      <motion.span className="block motion-reduce:inline" style={leadStyle}>{lead}</motion.span>{" "}
      <motion.span className="hero-accent block motion-reduce:inline" style={accentStyle}>{accent}</motion.span>
    </p>
  );
}

function Hero({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion();
  const filmProgress = useMotionValue(0);
  // The film advances in decoded frames. Ease between them so the copy glides.
  const copyProgress = useSpring(filmProgress, { stiffness: 170, damping: 28, mass: 0.6, restDelta: 0.0005 });
  const company = useHeroBeat(copyProgress, heroBeats.intro);
  const headline = useHeroBeat(copyProgress, heroBeats.intro, 1);
  const accent = useHeroBeat(copyProgress, heroBeats.intro, 2);
  // The CTA closes the opening beat, then returns once the last line has landed.
  const ctaPoints = [0.195, 0.26, 0.82, 0.88];
  const ctaOpacity = useTransform(copyProgress, ctaPoints, [1, 0, 0, 1], { ease: heroEase });
  const ctaY = useTransform(copyProgress, ctaPoints, [0, -20, 24, 0], { ease: heroEase });
  const ctaPointer = useTransform(ctaOpacity, (opacity) => opacity >= 0.4 ? "auto" : "none");

  return (
    <PinnedFactoryFilm progress={filmProgress} reduceMotion={reduce}>
      <div className="hero-copy pointer-events-none relative z-10 mx-auto flex h-full w-[min(calc(100%-3rem),1520px)] items-end lg:w-[min(calc(100%-6rem),1520px)]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: reduce ? 0 : 0.8, ease: easeOut }}
          className="w-full max-w-[46rem]"
        >
          <div className="grid items-end motion-reduce:gap-2">
            <div className="motion-safe:[grid-area:1/1]">
              <motion.p style={company} className="hero-eyebrow">
                Kansuee Industries Pvt. Ltd.
              </motion.p>
              <h1 className="hero-title">
                <motion.span className="block" style={headline}>Manufacturer of</motion.span>{" "}
                <motion.span className="block" style={headline}>Reliable Hardware &amp;</motion.span>{" "}
                <motion.span className="hero-accent block" style={accent}>Stationery Solutions</motion.span>
              </h1>
            </div>
            <HeroStatement progress={copyProgress} beat={heroBeats.trust} lead="Built on" accent="Trust" />
            <HeroStatement progress={copyProgress} beat={heroBeats.quality} lead="Driven by" accent="Quality" />
            <HeroStatement progress={copyProgress} beat={heroBeats.technology} lead="Powered by" accent="Technology" />
          </div>
          <motion.div
            style={reduce ? { opacity: 1, y: 0, pointerEvents: "auto" } : { opacity: ctaOpacity, y: ctaY, pointerEvents: ctaPointer }}
            className="hero-action w-fit has-[:focus-visible]:pointer-events-auto! has-[:focus-visible]:transform-none! has-[:focus-visible]:opacity-100!"
          >
            <a href="#contact" className="hero-cta group">
              ENQUIRY NOW <ArrowRight size={18} strokeWidth={2.25} aria-hidden="true" className="transition-transform duration-300 ease-out motion-safe:group-hover:translate-x-1" />
            </a>
          </motion.div>
        </motion.div>
      </div>
    </PinnedFactoryFilm>
  );
}

function GalleryImage({ image, slot, sizes, onSelect }: {
  image: { src: string; alt: string };
  slot: number;
  sizes: string;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.38, 0.62, 1], [1.16, 1, 1, 1.1]);
  const y = useTransform(scrollYProgress, [0, 0.38, 0.62, 1], ["5%", "0%", "0%", "-4%"]);
  const x = useTransform(scrollYProgress, [0, 0.38, 0.62, 1], [`${(slot - 1) * 4}%`, "0%", "0%", `${(1 - slot) * 3}%`]);
  const mask = useTransform(scrollYProgress, (progress) => `inset(${11 * (1 - Math.min(1, progress / 0.34))}% 0 0)`);

  return (
    <button ref={ref} type="button" onClick={onSelect} disabled={slot === 1} aria-label={slot === 1 ? image.alt : `Move ${image.alt} to center`} className="relative block h-full w-full overflow-hidden rounded-lg disabled:cursor-default">
      <motion.div className="absolute inset-0" style={{ clipPath: reduce ? "none" : mask }}>
        <motion.div className="absolute inset-0" style={reduce ? { x: 0, y: 0, scale: 1 } : { x, y, scale }}>
          <AnimatePresence initial={false}>
            <motion.div
              key={image.src}
              className="absolute inset-0"
              initial={{ opacity: 0.35, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.38, ease: easeOut }}
            >
              <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </button>
  );
}

function About() {
  const images = [
    { src: siteAssets.about.tapes, alt: "Collection of adhesive tapes" },
    { src: siteAssets.about.factory, alt: "Adhesive tape manufacturing line" },
    { src: siteAssets.about.stationery, alt: "Stationery products on a desk" },
  ];
  const [positions, setPositions] = useState([0, 1, 2]);
  function swapWithCenter(slot: number) {
    if (slot === 1) return;
    setPositions(current => {
      const next = [...current];
      [next[slot], next[1]] = [next[1], next[slot]];
      return next;
    });
  }
  function galleryImage(slot: number, sizes: string) {
    return <GalleryImage image={images[positions[slot]]} slot={slot} sizes={sizes} onSelect={() => swapWithCenter(slot)} />;
  }
  return (
    <section id="about" className="overflow-clip py-10 lg:pb-5 lg:pt-16">
      <div className="mx-auto w-[min(calc(100%-3rem),1520px)] lg:w-[min(calc(100%-6rem),1520px)]">
        <div className="grid gap-5 lg:grid-cols-[330px_1fr] lg:items-start lg:gap-[0px]">
          <Reveal><Kicker>About Kansuee</Kicker></Reveal>
          <ScrollHeading><h2 className="display-font text-[34px] leading-[1.08] text-[var(--forest-dark)] sm:text-[40px] lg:text-[42px]">Reliable Adhesive Tapes And Stationery Solutions For Every Industry.</h2></ScrollHeading>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-[0.72fr_1.45fr_0.72fr] lg:items-start lg:gap-6">
          <div className="sm:col-span-1">
            <div className="group relative aspect-[3/4] overflow-hidden rounded-lg about-card-shadow lg:h-[clamp(260px,28vw,410px)] lg:aspect-auto">{galleryImage(0, "(max-width:640px) 100vw, 25vw")}</div>
            <a href="#products" className="mt-7 inline-flex h-[54px] w-full items-center justify-center gap-5 rounded-md bg-[var(--forest)] px-7 text-sm font-bold text-white shadow-md transition motion-safe:hover:-translate-y-1 hover:bg-[var(--forest-dark)] sm:w-auto sm:min-w-[260px]">Know More About Us <ArrowRight size={17} /></a>
          </div>
          <div className="sm:col-span-1">
            <div className="relative aspect-[1.25/1] overflow-hidden rounded-lg about-card-shadow lg:h-[clamp(320px,33vw,480px)] lg:aspect-auto">{galleryImage(1, "(max-width:640px) 100vw, 48vw")}</div>
          </div>
          <div className="sm:col-span-2 lg:col-span-1 lg:motion-safe:sticky lg:motion-safe:top-[105px]">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-lg about-card-shadow lg:h-[clamp(150px,16vw,230px)] lg:aspect-auto">{galleryImage(2, "(max-width:1024px) 100vw, 25vw")}</div>
            <Reveal className="mt-7" delay={0.08}><span className="mb-5 block h-[3px] w-12 bg-[var(--gold)]" /><p className="text-[13px] leading-[1.65] text-[#425149] lg:text-[15px]">Our advanced manufacturing capabilities, quality processes and focus on innovation ensure reliable, high-performance products for diverse applications.</p></Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 0.42, 0.58, 1], ["-4%", "0%", "0%", "4%"]);
  const photoScale = useTransform(scrollYProgress, [0, 0.42, 0.58, 1], [1.1, 1, 1, 1.1]);
  const progress = useMotionValue(0);

  useEffect(() => {
    if (reduceMotion) {
      progress.jump(1);
      return;
    }
    if (!inView || progress.get() === 1) return;
    const controls = animate(progress, 1, { duration: 2, ease: "linear" });
    return () => controls.stop();
  }, [inView, reduceMotion, progress]);

  return (
    <section ref={sectionRef} aria-label="Kansuee at a glance" className="relative isolate overflow-hidden bg-[#00462d] py-10 sm:py-14 lg:py-[70px]">
      <MotionImage src="/images/stats-factory.png" alt="" fill sizes="100vw" className="-z-30 object-cover object-center" style={reduceMotion ? { y: 0, scale: 1 } : { y: photoY, scale: photoScale }} />
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[#00482d]/55" />
      <Image src="/images/stats-overlay.png" alt="" fill sizes="100vw" className="-z-10 object-fill opacity-55" />
      <Image src="/images/stats-vignette.png" alt="" fill sizes="100vw" className="-z-10 object-fill" />
      <div className="mx-auto grid w-[min(calc(100%-2rem),1400px)] grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-6 lg:gap-x-0 lg:gap-y-0">
        {stats.map(([value, label], i) => (
          <div key={label} className="relative min-w-0 px-2 text-center lg:px-4 xl:px-6 lg:after:absolute lg:after:right-0 lg:after:top-5 lg:after:h-[76%] lg:after:w-px lg:after:bg-white/20 lg:last:after:hidden">
            <motion.div initial={false} animate={inView || reduceMotion ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 8, scale: 0.94 }} transition={{ duration: reduceMotion ? 0 : 0.45, ease: easeOut }}>
              <Image src={i === 5 ? "/images/stats-globe-new.png" : `/images/stats-icon-${i + 3}.png`} alt="" width={30} height={30} className="mx-auto mb-3 size-[30px] object-contain" />
            </motion.div>
            <div className="whitespace-nowrap text-[clamp(22px,5.8vw,32px)] font-extrabold leading-tight tracking-tight text-white tabular-nums lg:text-[clamp(22px,2.4vw,34px)]"><AnimatedCounter value={value} progress={progress} /></div>
            <span aria-hidden="true" className="mx-auto mt-3 block h-[3px] w-7 rounded-full bg-[var(--gold)]" />
            <div className="mx-auto mt-3 max-w-[116px] text-[10px] font-bold uppercase leading-[1.4] tracking-[0.08em] text-white">{label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function HoverTilt({ children }: { children: ReactNode }) {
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

type Product = { title: string; image: string; description: string; tapeModel?: TapeModel };

function ProductVisual({ product, active }: { product: Product; active: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const nearViewport = useInView(ref, { margin: "160px 0px", once: true });
  const reduceMotion = useReducedMotion();
  const [previewVisible, setPreviewVisible] = useState(false);
  return (
    <span ref={ref} className="absolute inset-0">
      <Image src={product.image} alt={product.title} fill sizes="(max-width:640px) 80vw, 25vw" className={`object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-10 motion-safe:group-hover:rotate-[-10deg] motion-safe:group-hover:scale-125 motion-safe:group-focus-within:-translate-y-10 motion-safe:group-focus-within:rotate-[-10deg] motion-safe:group-focus-within:scale-125 ${active ? "motion-safe:-translate-y-6 motion-safe:rotate-[-8deg] motion-safe:scale-110" : ""} ${previewVisible && !reduceMotion ? "opacity-0" : ""}`} />
      {product.tapeModel && nearViewport && !reduceMotion && (
        <ProductTapePreview model={product.tapeModel} active={active} onVisibleChange={setPreviewVisible} />
      )}
    </span>
  );
}

function ProductScroll({ index, children }: { index: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 46%"] });
  const start = index * 0.07;
  const y = useTransform(scrollYProgress, [start, 0.83 + start], [24 + index * 9, 0]);
  const opacity = useTransform(scrollYProgress, [start, 0.8 + start], [0.5, 1]);

  return (
    <motion.div ref={ref} className="relative hover:z-20 focus-within:z-20 focus-within:opacity-100!" style={reduce ? { y: 0, opacity: 1 } : { y, opacity }}>
      {children}
    </motion.div>
  );
}

function Products() {
  const reduceMotion = useReducedMotion();
  const [division, setDivision] = useState<"hardware" | "stationery">("hardware");
  const [touchProduct, setTouchProduct] = useState<string | null>(null);
  const products: Product[] = division === "hardware"
    ? [
      { title: "BOPP Packaging Tape", image: "/images/product-bopp-transparent.png", description: "Strong, durable and reliable tapes for packaging and sealing needs.", tapeModel: "packing" },
      { title: "Masking & Insulation Tapes", image: "/images/product-masking-new.png", description: "Versatile, high-performance tapes for industrial and general applications.", tapeModel: "masking" },
      { title: "Stationery Products", image: "/images/product-third-new.png", description: "Everyday stationery essentials for offices, schools and institutions.", tapeModel: "blue" },
    ]
    : [
      // { title: "Stationery Products", image: "/images/product-notebooks-transparent.png", description: "Everyday stationery essentials for offices, schools and institutions." },
    ];

  return (
    <section id="products" className="relative overflow-hidden pb-16 pt-10 lg:py-14">
      <div className="mx-auto w-[min(calc(100%-3rem),1160px)]">
        <ScrollHeading className="text-center">
          <p className="mx-auto mb-3 w-fit rounded-full border border-[#dce7df] bg-[#f2f7f3] px-4 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[var(--forest)]">● Our Product Divisions</p>
          <h2 className="display-font text-balance text-[30px] leading-tight text-[var(--forest-dark)] sm:text-[42px]">Two Divisions. One <span className="text-[var(--forest)]">Commitment To Quality.</span></h2>
          <p className="mx-auto mt-3 max-w-[620px] text-[14px] leading-6 text-[#536058]">A focused range of industrial adhesive tapes and everyday stationery, designed for businesses and institutions.</p>
        </ScrollHeading>
        <div className="mx-auto mt-5 flex w-fit max-w-full overflow-hidden rounded-full border border-[#89a99a]" aria-label="Product divisions">
          {(["hardware", "stationery"] as const).map((tab) => (
            <button key={tab} type="button" aria-pressed={division === tab} onClick={() => setDivision(tab)} className={`relative isolate flex items-center justify-center gap-2 px-4 py-2.5 text-[12px] font-bold transition-colors sm:px-6 ${division === tab ? "text-white" : "text-[var(--forest)] hover:bg-[#eef5ef]"}`}>
              {division === tab && <motion.span layoutId="product-tab-indicator" className="absolute inset-0 -z-10 rounded-full bg-[var(--forest)]" transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }} />}
              <Image src={tab === "hardware" ? "/images/product-tape-icon.png" : "/images/product-notebook-icon.png"} alt="" width={18} height={18} className={`size-4 object-contain ${division === tab ? "brightness-0 invert" : "brightness-0 saturate-100 [filter:brightness(0)_saturate(100%)_invert(24%)_sepia(41%)_saturate(1591%)_hue-rotate(114deg)_brightness(91%)_contrast(104%)]"}`} />
              {tab === "hardware" ? "Hardware Division" : "Stationery Division"}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
        <motion.div key={division} exit={{ opacity: 0, y: reduceMotion ? 0 : -10 }} transition={{ duration: reduceMotion ? 0 : 0.22 }} className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, i) => (
            <ProductScroll key={product.title} index={i}>
              <HoverTilt>
              <article className={`group relative flex h-full min-h-[340px] flex-col items-center rounded-[14px] border border-[#e3e9e4] px-5 pb-5 pt-7 shadow-[0_6px_20px_rgba(0,60,40,.07)] transition-[background-color,box-shadow] duration-500 hover:z-10 hover:bg-[#bbd701] hover:shadow-[0_14px_32px_rgba(0,60,40,.14)] focus-within:z-10 focus-within:bg-[#bbd701] ${touchProduct === product.title ? "bg-[#bbd701]" : "bg-white"}`}>
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-0 h-px origin-center scale-x-0 bg-gradient-to-r from-transparent via-white to-transparent transition-transform duration-500 group-hover:scale-x-100 group-focus-within:scale-x-100" />
                <button type="button" aria-label={`Preview ${product.title}`} aria-pressed={touchProduct === product.title} onClick={() => setTouchProduct(current => current === product.title ? null : product.title)} className="relative mb-4 h-[170px] w-full [@media(hover:hover)]:pointer-events-none">
                  <ProductVisual product={product} active={touchProduct === product.title} />
                </button>
                <h3 style={{ fontFamily: "var(--font-manrope), sans-serif" }} className="text-[19px] font-extrabold text-[var(--forest)]">{product.title}</h3>
                <div className={`grid w-full transition-[grid-template-rows,opacity] duration-500 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100 [@media(hover:none)]:grid-rows-[1fr] [@media(hover:none)]:opacity-100 ${touchProduct === product.title ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <p className="mt-2 text-[13px] leading-5 text-[#425149]">{product.description}</p>
                    <a href="#contact" className="mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--forest)] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[var(--forest-dark)]">Explore Products <ArrowRight size={14} /></a>
                  </div>
                </div>
              </article>
              </HoverTilt>
            </ProductScroll>
          ))}
        </motion.div>
        </AnimatePresence>
      </div>
      <Image src="/images/product-curve.png" alt="" aria-hidden="true" width={340} height={175} className="pointer-events-none absolute bottom-0 right-0 -z-0 h-auto w-[18%] max-w-[260px]" />
    </section>
  );
}

const MotionImage = motion.create(Image);

function MissionVision() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Keep the original crop while the panels are centered. The extra scale covers the moving edges.
  const scale = useTransform(scrollYProgress, [0, 0.42, 0.58, 1], [1.13, 1, 1, 1.13]);
  const y = useTransform(scrollYProgress, [0, 0.42, 0.58, 1], ["-5.5%", "0%", "0%", "5.5%"]);
  const left = useTransform(scrollYProgress, [0, 0.4, 0.62, 1], ["-17%", "0%", "0%", "-11%"]);
  const right = useTransform(scrollYProgress, [0.06, 0.45, 0.64, 1], ["17%", "0%", "0%", "11%"]);
  const panelY = useTransform(scrollYProgress, [0, 0.36, 0.66, 1], [18, 0, 0, -12]);
  const panelOpacity = useTransform(scrollYProgress, [0, 0.34, 0.68, 1], [0.5, 1, 1, 0.6]);
  const photoStyle = reduce ? { scale: 1, y: 0 } : { scale, y };
  const panels = [
    { icon: Target, title: "What Drives Us", text: "Delivering dependable adhesive solutions through quality, innovation and consistent performance." },
    { icon: Eye, title: "Our Commitment Ahead", text: "Building lasting partnerships and setting higher standards in the adhesive industry." },
  ];

  return (
    <section ref={ref} id="mission" className="relative overflow-hidden">
      <MotionImage style={photoStyle} src={siteAssets.mission} alt="Kansuee manufacturing equipment" width={1718} height={532} sizes="100vw" className="hidden h-auto w-full xl:block" />
      <MotionImage style={photoStyle} src={siteAssets.mission} alt="" fill sizes="100vw" className="object-cover object-center xl:hidden" />

      <div className="absolute inset-0 z-10 hidden xl:block">
        {panels.map(({ icon: Icon, title, text }, i) => (
          <motion.div
            key={title}
            style={{ top: "26.1%", height: "47.7%", width: "27.25%", x: reduce ? 0 : i === 0 ? left : right, opacity: reduce ? 1 : panelOpacity }}
            className={`absolute bg-[rgba(0,74,49,.88)] text-white ${
              i === 0
                ? "left-0 [clip-path:polygon(0_0,100%_0,83%_100%,0_100%)]"
                : "right-0 [clip-path:polygon(17%_0,100%_0,100%_100%,0_100%)]"
            }`}
          >
            <div className={`absolute top-0 flex h-full flex-col justify-center py-2 ${i === 0 ? "left-[9.6%] w-[66%]" : "left-[21%] w-[74%]"}`}>
              <Icon size={26} strokeWidth={1.7} className="shrink-0" />
              <h3 style={{ fontFamily: "var(--font-manrope), sans-serif" }} className="mt-2 whitespace-nowrap text-[clamp(16px,1.65vw,26px)] font-bold leading-tight">{title}</h3>
              <span className="mt-2 block h-[3px] w-12 shrink-0 rounded-full bg-[var(--lime)]" />
              <p className="mt-3 text-[clamp(11px,0.95vw,15px)] leading-[1.45] text-white/90">{text}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 flex flex-col justify-center gap-4 px-4 py-8 sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-12 xl:hidden">
        {panels.map(({ icon: Icon, title, text }, i) => (
          <motion.div key={title} style={reduce ? { y: 0, opacity: 1 } : { y: panelY, opacity: panelOpacity }} className="w-full sm:w-1/2">
            <div className={`min-h-[165px] bg-[rgba(0,74,49,.9)] px-6 py-4 text-white shadow-[0_18px_45px_rgba(0,35,25,.18)] ${i === 0 ? "[clip-path:polygon(0_0,100%_0,94%_100%,0_100%)]" : "pl-10 [clip-path:polygon(6%_0,100%_0,100%_100%,0_100%)]"}`}>
              <Icon size={28} strokeWidth={1.7} />
              <h3 style={{ fontFamily: "var(--font-manrope), sans-serif" }} className="mt-4 text-[22px] font-bold leading-tight">{title}</h3>
              <span className="mt-3 block h-[3px] w-12 rounded-full bg-[var(--lime)]" />
              <p className="mt-5 max-w-[240px] text-[13px] leading-5 text-white/90">{text}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

// Illustrative regions aligned to the pins in container-map.png.
const supplyRegions = [
  { name: "Canada", x: 264, y: 175 },
  { name: "United Kingdom", x: 456, y: 140 },
  { name: "Middle East", x: 600, y: 230 },
  { name: "Southeast Asia", x: 727, y: 312 },
  { name: "Southern Africa", x: 530, y: 408 },
  { name: "Australia", x: 850, y: 430 },
];

function Reach() {
  const reduce = useReducedMotion();
  const mapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: mapRef, offset: ["start end", "end start"] });
  const mapScale = useTransform(scrollYProgress, [0, 0.38, 0.7, 1], [0.93, 1, 1, 0.98]);
  const mapY = useTransform(scrollYProgress, [0, 0.38, 0.7, 1], [18, 0, 0, -12]);
  const mapOpacity = useTransform(scrollYProgress, [0, 0.38], [0.6, 1]);
  return (
    <section id="reach" className="relative overflow-hidden bg-white py-10 lg:h-[clamp(340px,34vw,500px)] lg:py-0">
      <div className="mx-auto grid h-full w-[min(calc(100%-3rem),1520px)] items-center gap-6 lg:w-[min(calc(100%-6rem),1520px)] lg:grid-cols-[minmax(0,0.32fr)_minmax(0,1fr)] lg:gap-4">
        <div className="min-w-0">
          <div className="mb-6 flex items-center gap-4">
            <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--forest)]">Our Reach</span>
            <span className="h-px w-12 bg-[var(--gold)]" />
          </div>
          <ScrollHeading>
            <h2 className="display-font max-w-[390px] overflow-clip [overflow-clip-margin:0.2em] text-[clamp(30px,8vw,42px)] leading-[1.02] text-[var(--forest-dark)] sm:text-[46px] lg:text-[48px]">
              <span className="block">Connecting</span>
              <span className="block">businesses across</span>
              <span className="block">the world.</span>
            </h2>
          </ScrollHeading>
          <p className="mt-5 max-w-[390px] break-words text-[13px] leading-[1.55] text-[#6e7772] lg:text-[14px]">
            Explore our global supply and distribution network.
          </p>
          <a href="#contact" className="mt-7 inline-flex h-[48px] items-center justify-center rounded-[5px] border border-[var(--forest)] px-7 text-[12px] font-bold text-[var(--forest)] transition duration-300 motion-safe:hover:-translate-y-0.5 hover:bg-[var(--forest)] hover:text-white hover:shadow-lg">
            View Locations
          </a>
        </div>

        <div ref={mapRef} className="relative h-[260px] sm:h-[360px] lg:h-full">
          <motion.div className="relative h-full w-full overflow-hidden" style={reduce ? { scale: 1, y: 0, opacity: 1 } : { scale: mapScale, y: mapY, opacity: mapOpacity }}>
            <Image
              src={siteAssets.map}
              alt="Global manufacturing and supply location map"
              fill
              sizes="(max-width:1024px) 100vw, 72vw"
              className="object-contain object-center"
            />
            <svg
              viewBox="0 0 977 550"
              preserveAspectRatio="xMidYMid meet"
              className="pointer-events-none absolute inset-0 h-full w-full"
              role="img"
              aria-label="Illustrative supply regions: Canada, United Kingdom, Middle East, Southeast Asia, Southern Africa and Australia. Manufacturing base in Ahmedabad."
            >
              {supplyRegions.map(({ name, x, y }) => {
                const width = Math.max(name.length * 8 + 16, 114);
                return (
                  <g key={name} transform={`translate(${x - width / 2}, ${y + 21})`}>
                    <rect width={width} height={42} rx={5} fill="white" stroke="#dce7df" />
                    <text x={width / 2} y={16} textAnchor="middle" fill="#174631" fontSize={13} fontWeight={600} fontFamily="Arial, sans-serif">{name}</text>
                    <text x={width / 2} y={32} textAnchor="middle" fill="#59615c" fontSize={11} fontFamily="Arial, sans-serif">Supply Locations</text>
                  </g>
                );
              })}
            </svg>
          </motion.div>
          <Reveal delay={0.1} className="absolute bottom-1 left-0 w-[180px] rounded-[8px] border border-[#dfe8e3] bg-white px-3 py-2.5 shadow-[0_6px_14px_rgba(0,60,40,.05)] sm:bottom-5 lg:bottom-[54px] lg:w-[180px]">
            <div className="flex items-center gap-2.5">
              <span className="grid size-[29px] shrink-0 place-items-center rounded-full bg-[rgba(0,107,63,1)]">
                <Image src={siteAssets.reachIcons.supply} alt="" width={8} height={10} className="h-[12px] w-[9px] object-contain" />
              </span>
              <span className="whitespace-nowrap text-[10px] font-medium text-[#1e2722]">Manufacturing Base</span>
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <span className="grid size-[29px] shrink-0 place-items-center rounded-full bg-[rgba(253,203,8,1)]">
                <Image src={siteAssets.reachIcons.manufacturing} alt="" width={8} height={10} className="h-[12px] w-[9px] object-contain" />
              </span>
              <span className="whitespace-nowrap text-[10px] font-medium text-[#1e2722]">Supply Locations</span>
            </div>
          </Reveal>
          <p className="absolute bottom-5 right-0 hidden text-[9px] text-[#7c8580] lg:block">Illustrative network pins – locations to be confirmed.</p>
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const portraitImages = ["/images/client-portrait-1.png", "/images/client-portrait-2.png", "/images/sanjay-studio.png", "/images/client-portrait-3.png", "/images/vikram-studio.png"];
  const testimonials = [
    { name: "Rajesh Kulkarni", role: "Managing Partner, Western Pack Distributors", review: "Consistent adhesive strength and reliable dispatch schedules have made Kansuee our primary BOPP packaging tape supplier across western India." },
    { name: "Anita Mehta", role: "Procurement Head, Apex Office Supplies", review: "Kansuee consistently delivers dependable quality across masking and stationery products. Their responsive team makes repeat ordering simple and reliable." },
    { name: "Sanjay Patel", role: "Operations Director, Prime Industrial Solutions", review: "The product consistency, professional packaging and dependable lead times give us confidence when planning demanding industrial requirements." },
    { name: "Nisha Shah", role: "Director, Metro Trade Corporation", review: "From product guidance to after-sales support, Kansuee has been a dependable partner. Their team understands our specifications and responds quickly." },
    { name: "Vikram Desai", role: "Founder, National Packaging Network", review: "Reliable supply, strong adhesive performance and transparent communication have made Kansuee an important long-term partner for our distribution network." },
  ];
  const [page, setPage] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(1);
  const reduce = useReducedMotion();
  useEffect(() => {
    const update = () => setVisibleCount(window.innerWidth >= 1024 ? 4 : window.innerWidth >= 640 ? 2 : 1);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const pageCount = testimonials.length - visibleCount + 1;

  function goToSlide(index: number) {
    const slider = sliderRef.current;
    const card = slider?.children[index] as HTMLElement | undefined;
    if (!slider || !card) return;
    slider.scrollTo({ left: card.offsetLeft, behavior: reduce ? "instant" : "smooth" });
    setActive(null);
  }

  function syncSlide() {
    const slider = sliderRef.current;
    if (!slider) return;
    const cards = Array.from(slider.children) as HTMLElement[];
    const nearest = cards.slice(0, pageCount).reduce((best, card, i) => Math.abs(card.offsetLeft - slider.scrollLeft) < Math.abs(cards[best].offsetLeft - slider.scrollLeft) ? i : best, 0);
    setPage(nearest);
  }

  function changePage(direction: number) {
    const slider = sliderRef.current;
    if (!slider) return;
    const maxScroll = slider.scrollWidth - slider.clientWidth;
    if (direction > 0 && slider.scrollLeft >= maxScroll - 2) goToSlide(0);
    else if (direction < 0 && slider.scrollLeft <= 2) slider.scrollTo({ left: maxScroll, behavior: reduce ? "instant" : "smooth" });
    else goToSlide(Math.max(0, Math.min(pageCount - 1, page + direction)));
  }

  return (
    <section id="testimonials" className="bg-[#fafafa] py-10 lg:py-12">
      <div className="mx-auto w-[min(calc(100%-3rem),1040px)]">
        <ScrollHeading className="text-center">
          <p className="mx-auto flex w-fit items-center gap-2 rounded-full border border-[#dce7df] bg-[rgba(242,248,243,1)] px-4 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[rgba(0,91,53,1)]">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[rgba(245,201,40,1)]" />
            Testimonial
          </p>
          <h2 className="display-font mt-4 text-balance text-[30px] leading-tight text-[var(--forest-dark)] sm:text-[38px]">Our Happy <span className="text-[rgba(0,107,60,1)]">Clients Say</span></h2>
        </ScrollHeading>
        <div ref={sliderRef} onScroll={syncSlide} className="hide-scrollbar relative mt-7 flex snap-x snap-mandatory items-start gap-5 overflow-x-auto pb-3">
          {testimonials.map((_, index) => {
            const person = testimonials[index];
            const selected = active === index;
            return (
              <motion.article key={index} {...revealProps(reduce, (index % visibleCount) * 0.065)} className="group min-w-0 shrink-0 snap-start basis-full sm:basis-[calc((100%-1.25rem)/2)] lg:basis-[calc((100%-3.75rem)/4)]" onMouseEnter={() => setActive(index)} onMouseLeave={() => setActive(current => current === index ? null : current)}>
                <button type="button" aria-label={`Read review by ${person.name}`} aria-expanded={selected} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setActive(index); }} onBlur={() => setActive(current => current === index ? null : current)} onClick={() => setActive(index)} className="relative block aspect-[0.95/1] w-full overflow-hidden rounded-xl text-left focus-visible:outline-offset-4">
                  <motion.div initial={false} animate={{ opacity: selected ? 0 : 1 }} transition={{ duration: reduce ? 0 : 0.25 }} className="absolute inset-0">
                    <Image src={portraitImages[index]} alt="" fill sizes="(max-width:640px) 90vw, (max-width:1024px) 45vw, 25vw" className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]" />
                  </motion.div>
                  <motion.div initial={false} animate={{ opacity: selected ? 1 : 0, y: selected || reduce ? 0 : 12 }} transition={{ duration: reduce ? 0 : 0.3 }} className="absolute inset-0 flex flex-col bg-[linear-gradient(145deg,#006c43,#00482e)] p-5 text-white">
                    <div className="flex items-center gap-2"><span className="text-[14px] text-[#ffd000]">★★★★★</span><span className="text-[10px]">5.0 Rating</span><Image src="/images/client-quote.png" alt="" width={24} height={24} className="ml-auto size-6 object-contain opacity-30" /></div>
                    <p className="hide-scrollbar my-auto min-h-0 overflow-y-auto py-3 text-[13px] leading-5">{person.review}</p>
                    <div className="flex shrink-0 items-center gap-3">
                      <Image src={portraitImages[index]} alt="" width={44} height={44} className="size-11 shrink-0 rounded-full object-cover" />
                      <span aria-hidden="true" className="h-8 w-0.5 shrink-0 rounded-full bg-[#ffd000]" />
                      <div className="min-w-0">
                        <strong className="block text-[15px] font-extrabold leading-tight">{person.name}</strong>
                        <span className="mt-1 block text-xs leading-tight text-white/80">{person.role}</span>
                      </div>
                    </div>
                  </motion.div>
                </button>
                <h3 className={`mt-2 text-[14px] font-bold text-[var(--forest)] ${selected ? "invisible" : ""}`} style={{ fontFamily: "var(--font-manrope), sans-serif" }}>{person.name}</h3>
                <p className={`mt-1 text-[11px] text-[#59615c] ${selected ? "invisible" : ""}`}>{person.role}</p>
              </motion.article>
            );
          })}
        </div>
        <div className="mt-6 flex items-center justify-center gap-4">
          <button type="button" aria-label="Previous testimonials" onClick={() => changePage(-1)} className="grid size-9 place-items-center rounded-full bg-[#e3f0e9] text-[var(--forest)] transition hover:bg-[var(--forest)] hover:text-white"><ArrowRight className="rotate-180" size={16} /></button>
          <div className="flex gap-2">{testimonials.slice(0, pageCount).map((person, i) => <button key={person.name} type="button" aria-label={`Show testimonials starting at ${person.name}`} aria-current={page === i ? "true" : undefined} onClick={() => goToSlide(i)} className={`size-2 rounded-full ${page === i ? "bg-[var(--forest)]" : "bg-[#cbd9d0]"}`} />)}</div>
          <button type="button" aria-label="Next testimonials" onClick={() => changePage(1)} className="grid size-9 place-items-center rounded-full bg-[#e3f0e9] text-[var(--forest)] transition hover:bg-[var(--forest)] hover:text-white"><ArrowRight size={16} /></button>
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const reduceMotion = useReducedMotion();
  const [collapsed, setCollapsed] = useState<number[]>([]);
  const faqItems = [
    ["What products does Kansuee Industries manufacture?", "We manufacture BOPP packaging tapes, masking tapes, electrical insulation tapes, surface protection films and stationery products."],
    ["Do you provide private labelling and OEM manufacturing?", "Yes, we provide private labelling and OEM manufacturing solutions for business requirements."],
    ["How can I become an authorized distributor for Kansuee brands?", "Contact our team with your business details and market profile to explore distributor opportunities."],
    ["What quality standards do your manufacturing facilities follow?", "Our manufacturing processes follow ISO 9001:2015 quality management standards."],
    ["What is the typical lead time for bulk and export orders?", "Lead times depend on product type, order quantity and shipping destination. Contact our team for an estimated schedule."],
    ["Do you offer customized sizes or specifications?", "Yes, customized product specifications can be discussed according to your business requirements."],
  ];

  return (
    <section id="faq" className="relative overflow-hidden py-12 lg:py-14">
      <Image src="/images/faq-curve-left.png" alt="" aria-hidden="true" width={394} height={186} className="pointer-events-none absolute left-0 top-0 h-auto w-[24%] max-w-[394px]" />
      <Image src="/images/faq-curve-right.png" alt="" aria-hidden="true" width={394} height={186} className="pointer-events-none absolute right-0 top-0 h-auto w-[24%] max-w-[394px]" />

      <div className="relative z-10 mx-auto w-[min(calc(100%-3rem),1276px)]">
        <ScrollHeading className="text-center">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.32em] text-[var(--forest)] sm:text-[11px]">FAQs</p>
          <h2 className="display-font text-[34px] leading-[1.05] text-[var(--forest)] sm:text-[48px] lg:text-[54px]">Got Questions? We Have Answers.</h2>
          <p className="mx-auto mt-3 max-w-[760px] text-[12px] leading-5 text-[#5f6963] sm:text-[13px]">Quick answers to common queries about our products, manufacturing, distribution<br className="hidden sm:block" /> and OEM services.</p>
        </ScrollHeading>

        <div className="mt-14 grid gap-5 sm:grid-cols-2">
          {faqItems.map(([question, answer], i) => (
            <Reveal key={question} delay={(i % 2) * 0.07}>
              <div className="relative flex min-h-[100px] items-center justify-between gap-5 overflow-hidden rounded-[15px] border border-[#d6dfd9] bg-white px-6 py-5 shadow-[0_3px_10px_rgba(0,60,40,.045)] transition-[box-shadow,border-color] duration-300 hover:border-[#89a99a] hover:shadow-[0_8px_22px_rgba(0,60,40,.10)]">
                <div className="relative z-10 flex-1 pr-2">
                  <h3 style={{ fontFamily: "var(--font-manrope), sans-serif" }} className="text-[13px] font-bold leading-[1.4] text-[var(--forest)] sm:text-[14px]">
                    <button type="button" className="text-left" aria-expanded={!collapsed.includes(i)} aria-controls={`faq-answer-${i}`} onClick={() => setCollapsed(current => current.includes(i) ? current.filter(n => n !== i) : [...current, i])}>{question}</button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {!collapsed.includes(i) && <motion.div id={`faq-answer-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.3 }} className="overflow-hidden"><p className="mt-2 max-w-[510px] text-[10px] leading-[1.5] text-[#5f6963] sm:text-[11px]">{answer}</p></motion.div>}
                  </AnimatePresence>
                </div>
                <button type="button" aria-label={`${collapsed.includes(i) ? "Expand" : "Collapse"} ${question}`} aria-expanded={!collapsed.includes(i)} aria-controls={`faq-answer-${i}`} onClick={() => setCollapsed(current => current.includes(i) ? current.filter(n => n !== i) : [...current, i])} className="relative z-10 grid size-7 shrink-0 place-items-center rounded-full border border-[var(--forest)] text-[var(--forest)]">
                  <span className="absolute h-px w-2.5 bg-current" />
                  <span className={`absolute h-px w-2.5 bg-current transition-transform duration-300 ${collapsed.includes(i) ? "rotate-90" : "rotate-0 scale-0"}`} />
                </button>
                <Image src="/images/faq-card-corner.png" alt="" aria-hidden="true" width={102} height={35} className="pointer-events-none absolute bottom-0 right-0 h-auto w-[68px]" />
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.08}>
          <div className="mt-8 flex min-h-[88px] flex-col items-start justify-center gap-4 rounded-[12px] bg-[var(--forest)] px-7 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-7">
              <span className="text-[16px] font-bold sm:text-[18px]">Still have a <strong className="text-[#f7c400]">question?</strong></span>
              <span className="border-white/20 text-[11px] leading-5 text-white/75 sm:border-l sm:pl-7 sm:text-[12px]">Our team is here to help you with product, partnership, or OEM enquiries.</span>
            </div>
            <a href="#contact" className="inline-flex h-11 min-w-[150px] shrink-0 items-center justify-center gap-3 rounded-full bg-[#f7c400] px-6 text-[12px] font-black text-[#1c241f] transition motion-safe:hover:-translate-y-0.5 hover:bg-[var(--lime)]">Contact Us <ArrowRight size={15} /></a>
          </div>
        </Reveal>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-[var(--lime)]" />
    </section>
  );
}

function Footer() {
  return (
    <footer id="contact" className="bg-[#1c1d19] text-white">
      <div className="h-1 bg-[#c6e000]" />
      <div className="mx-auto grid w-full max-w-[1180px] gap-12 px-6 py-12 sm:px-10 lg:grid-cols-[300px_400px_280px] lg:items-start lg:justify-between lg:gap-6 lg:px-8 lg:py-[52px]">
        <Reveal>
          <div className="inline-flex bg-white p-1">
            <a href="#home" aria-label="Kansuee home" className="relative block h-[58px] w-[86px]">
              <Image src={siteAssets.logo} alt="Kansuee" fill sizes="86px" className="object-contain" />
            </a>
          </div>
          <p className="mt-6 max-w-[280px] text-[13.5px] leading-[1.7] text-white/65">A trusted manufacturer of hardware and stationery products, delivering quality, reliability, and customer value across domestic and international markets.</p>
          <div className="mt-6 flex gap-2.5">
            {footerSocials.map(([Icon, label]) => (
              <a key={label} href="#" aria-label={label} className="grid size-[38px] place-items-center rounded-[6px] bg-white/10 text-white/85 transition hover:bg-[#c6e000] hover:text-[#141814]">
                <Icon />
              </a>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.065}>
          <h3 className="font-[family-name:var(--font-manrope),sans-serif] text-[18px] font-bold leading-none tracking-normal text-white">Quick Links</h3>
          <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-4 text-[13.5px] leading-5 text-white/70">
            {footerQuickLinks.map(([label, href]) => (
              <a key={label} href={href} className="w-fit transition-[color,translate] duration-300 motion-safe:hover:translate-x-1 hover:text-[#c6e000]">{label}</a>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.13}>
          <h3 className="font-[family-name:var(--font-manrope),sans-serif] text-[18px] font-bold leading-none tracking-normal text-white">Get in Touch</h3>
          <div className="mt-6 space-y-3.5 text-[13.5px] leading-5 text-white/70">
            <a href="tel:+917940000000" className="flex items-center gap-3 transition hover:text-[#c6e000]"><Phone size={15} strokeWidth={2} className="shrink-0 text-[var(--gold)]" />+91 79 4000 0000</a>
            <a href="mailto:info@kansuee.co.in" className="flex items-center gap-3 transition hover:text-[#c6e000]"><Mail size={15} strokeWidth={2} className="shrink-0 text-[var(--gold)]" />info@kansuee.co.in</a>
            <p className="flex max-w-[250px] items-start gap-3"><MapPin size={15} strokeWidth={2} className="mt-0.5 shrink-0 text-[var(--gold)]" /><span>Plot 42, GIDC Industrial Estate, Ahmedabad, Gujarat, India</span></p>
          </div>
        </Reveal>
      </div>
      <div className="bg-[#0e3d2a]">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col justify-between gap-1.5 px-6 py-3.5 text-[12.5px] font-medium text-white/85 sm:flex-row sm:items-center sm:px-10 lg:px-8">
          <p>© 2026 Kansuee Industries Pvt. Ltd. All rights reserved.</p>
          <p>Hardware &amp; Stationery Manufacturing Excellence</p>
        </div>
      </div>
    </footer>
  );
}

function Loader({ onComplete }: { onComplete: () => void }) {
  const [visible, setVisible] = useState(true);
  const reduce = useReducedMotion();
  useEffect(() => { const timer = setTimeout(() => setVisible(false), reduce ? 0 : 1100); return () => clearTimeout(timer); }, [reduce]);
  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div className="fixed inset-0 z-[100] grid place-items-center bg-[var(--forest-dark)] text-white" exit={{ y: "-100%" }} transition={{ duration: reduce ? 0 : 0.7, ease: [0.76, 0, 0.24, 1] }}>
          <div className="text-center">
            <div className="relative mx-auto w-fit p-2">
            <motion.div aria-hidden="true" className="absolute inset-0 rounded-[24px] border border-white/15" />
            <motion.div aria-hidden="true" className="absolute inset-0 rounded-[24px] border-2 border-transparent border-t-[var(--lime)] border-r-[var(--lime)]" initial={{ rotate: -30, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: reduce ? 0 : 0.8 }} />
            <motion.div initial={{ scale: 0.92, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.6, ease: easeOut }} className="mx-auto flex h-28 w-40 items-center justify-center rounded-2xl bg-white p-3">
              <Image src={siteAssets.logo} alt="Kansuee" width={140} height={96} preload className="h-full w-full object-contain" />
            </motion.div>
            </div>
            <div className="mt-7 h-1 w-52 overflow-hidden rounded-full bg-white/15"><motion.div className="h-full origin-left bg-[var(--lime)]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: reduce ? 0 : 1, ease: "easeInOut" }} /></div>
            <p className="mt-4 text-xs font-bold tracking-[0.3em] text-white/65">Brand for Every Hand</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function HomePage() {
  const [ready, setReady] = useState(false);
  const { scrollYProgress } = useScroll();
  const scrollProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  // A single subscription keeps the initial HTML and first client render identical.
  const reduceMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, serverMotionPreference);
  return (
    <ReducedMotion.Provider value={reduceMotion}>
      <MotionConfig reducedMotion="user" skipAnimations={reduceMotion}>
        <main>
          <motion.div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-[rgba(187,215,1,1)]" style={{ scaleX: reduceMotion ? scrollYProgress : scrollProgress }} />
          <Loader onComplete={() => setReady(true)} />
          <Navbar ready={ready} />
          <Hero ready={ready} />
          <div><About /></div>
          <div><Stats /></div>
          <div><Products /></div>
          <div><MissionVision /></div>
          <div><Reach /></div>
          <div><Testimonials /></div>
          <div><FAQ /></div>
          <div><Footer /></div>
        </main>
      </MotionConfig>
    </ReducedMotion.Provider>
  );
}
