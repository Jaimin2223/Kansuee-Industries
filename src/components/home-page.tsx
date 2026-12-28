"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { animate, AnimatePresence, motion, MotionConfig, useInView, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import {
  ArrowRight,
  ChevronDown,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  Phone,
  Quote,
  Search,
  Truck,
  Users,
  X,
} from "lucide-react";
import gsap from "gsap";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode, type RefObject } from "react";
import { siteAssets } from "@/data/site-assets";
import { MissionStory } from "./mission-story";
import { PinnedFactoryFilm } from "./pinned-factory-film";
import type { TapeModel } from "./product-tape-preview";
import { ScrollIndicator } from "./scroll-indicator";
import { useScrollScene } from "./scroll-scene";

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

// Counts from zero to its value, once, when the number itself scrolls into view.
function AnimatedCounter({ value, delay = 0 }: { value: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const ready = useContext(PageReady);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const target = Number(value.replace(/\D/g, ""));
  const count = useMotionValue(0);
  const display = useTransform(count, (amount) => formatCounterValue(value, amount));

  useEffect(() => {
    if (!ready || !inView) return;
    if (reduce) {
      count.jump(target);
      return;
    }
    const controls = animate(count, target, { duration: 1.8, delay, ease: easeOut });
    return () => controls.stop();
  }, [ready, inView, reduce, target, delay, count]);

  // The hidden final value reserves the width, so nothing shifts while counting.
  return (
    <span ref={ref} className="inline-grid tabular-nums">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="invisible [grid-area:1/1]">{value}</span>
      <motion.span aria-hidden="true" className="text-center [grid-area:1/1]">{display}</motion.span>
    </span>
  );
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
const PageReady = createContext(false); // True once the loader has left the screen.
const useReducedMotion = () => useContext(ReducedMotion);
const prefersReducedMotion = () => window.matchMedia(motionQuery).matches;
const serverMotionPreference = () => false;

function subscribeToMotionPreference(update: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

const twoColumnQuery = "(min-width: 768px)";
const hasTwoColumns = () => window.matchMedia(twoColumnQuery).matches;
const serverTwoColumns = () => true;

function subscribeToTwoColumns(update: () => void) {
  const query = window.matchMedia(twoColumnQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

const easeOut = [0.22, 1, 0.36, 1] as const;
const viewport = { once: true, margin: "0px 0px -8% 0px" } as const;
const settled = { opacity: 1, y: 0 };

// Keep section backgrounds and anchor positions fixed. Only the content enters.
function revealProps(reduce: boolean, delay = 0) {
  return {
    initial: { opacity: 0, y: 28 },
    animate: reduce ? settled : undefined,
    whileInView: settled,
    viewport,
    transition: reduce ? { duration: 0 } : { duration: 0.8, ease: easeOut, delay },
  };
}

function Reveal({ children, className, delay }: {
  children: ReactNode; className?: string; delay?: number;
}) {
  const reduce = useReducedMotion();
  return <motion.div className={className} {...revealProps(reduce, delay)}>{children}</motion.div>;
}

const shell = "mx-auto w-[min(calc(100%-3rem),1520px)] lg:w-[min(calc(100%-6rem),1520px)]";
const shellNarrow = "mx-auto w-[min(calc(100%-3rem),1320px)] lg:w-[min(calc(100%-6rem),1320px)]";

function TitleWord({ children, progress, start, className }: {
  children: string; progress: MotionValue<number>; start: number; className?: string;
}) {
  const reduce = useReducedMotion();
  const opacity = useTransform(progress, [start, start + 0.4], [0.14, 1]);
  const y = useTransform(progress, [start, start + 0.4], ["0.32em", "0em"]);
  return <motion.span className={`inline-block ${className ?? ""}`} style={reduce ? { opacity: 1, y: 0 } : { opacity, y }}>{children}</motion.span>;
}

// Section headings read themselves in, word by word, with the scroll.
function SectionTitle({ text, accent, className = "" }: { text: string; accent?: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.5"] });
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.6, restDelta: 0.001 });
  const plain = text.split(" ").length;
  const words = [...text.split(" "), ...(accent ? accent.split(" ") : [])];
  return (
    <h2 ref={ref} className={`section-title ${className}`}>
      {words.map((word, i) => (
        <span key={i}>
          <TitleWord progress={progress} start={(i / words.length) * 0.6} className={i >= plain ? "text-[var(--forest)]" : undefined}>{word}</TitleWord>{" "}
        </span>
      ))}
    </h2>
  );
}

// A compact heading whose words rise out of their own line, once.
function RisingTitle({ text, accent, className = "" }: { text: string; accent?: string; className?: string }) {
  const reduce = useReducedMotion();
  const plain = text.split(" ").length;
  const words = [...text.split(" "), ...(accent ? accent.split(" ") : [])];
  return (
    <motion.h2 initial="hidden" animate={reduce ? "shown" : undefined} whileInView="shown" viewport={viewport} className={`rising-title ${className}`}>
      {words.map((word, i) => (
        <span key={i}>
          <span className="rising-word">
            <motion.span
              className={`inline-block ${i >= plain ? "text-[var(--forest)]" : ""}`}
              variants={{ hidden: { y: "115%" }, shown: { y: "0%" } }}
              transition={reduce ? { duration: 0 } : { duration: 0.9, ease: easeOut, delay: i * 0.045 }}
            >
              {word}
            </motion.span>
          </span>{" "}
        </span>
      ))}
    </motion.h2>
  );
}

// Dark bands open from a rounded panel to the full width of the page.
function useBandReveal(ref: RefObject<HTMLElement | null>) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.4"] });
  const inset = useTransform(scrollYProgress, [0, 1], [6, 0]);
  const radius = useTransform(scrollYProgress, [0, 1], [32, 0]);
  const clipPath = useMotionTemplate`inset(0% ${inset}% round ${radius}px)`;
  return reduce ? "none" : clipPath;
}

function Kicker({ children, centered = false, light = false }: { children: ReactNode; centered?: boolean; light?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <Reveal className={`section-kicker ${centered ? "justify-center" : ""} ${light ? "text-white!" : ""}`}>
      <motion.span
        aria-hidden="true"
        className="h-0.5 w-8 shrink-0 origin-left rounded-full bg-[var(--gold)]"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={viewport}
        transition={{ duration: reduce ? 0 : 0.8, ease: easeOut, delay: reduce ? 0 : 0.15 }}
      />
      <p>{children}</p>
    </Reveal>
  );
}

const navTargets: Record<string, string> = { Home: "#home", "About Us": "#about", Products: "#products", "Contact Us": "#contact" };
const navHref = (item: string) => navTargets[item] ?? "#contact";

// The section under the reading line, or nothing between linked sections.
function currentNavItem() {
  // The footer can be too short to reach the line, so the page end counts too.
  if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) return "Contact Us";
  const line = window.innerHeight * 0.4;
  return Object.keys(navTargets).find((item) => {
    const box = document.querySelector(navTargets[item])?.getBoundingClientRect();
    return box && box.top <= line && box.bottom > line;
  });
}

function Logo() {
  return (
    <a href="#home" aria-label="Kansuee home" className="site-logo group">
      <Image src={siteAssets.logo} alt="Kansuee" width={98} height={68} loading="eager" fetchPriority="high" className="h-full w-auto object-contain transition-transform duration-500 motion-safe:group-hover:scale-[1.03]" />
    </a>
  );
}

function CallLink({ className = "", full = false }: { className?: string; full?: boolean }) {
  return (
    <a href="tel:+919227740042" aria-label="Call us today, +91 9227740042" className={`site-call ${className}`}>
      <span className="site-call-icon"><Phone size={16} strokeWidth={2.25} aria-hidden="true" /></span>
      <span className={full ? "block" : "hidden md:block"}><strong>Call Us Today !</strong>+91 9227740042</span>
    </a>
  );
}

function Navbar({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | undefined>("Home");

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    const onResize = () => { if (window.innerWidth >= 1280) setOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 30);
      setActive(currentNavItem());
    };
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
        data-scrolled={scrolled}
        className="site-header fixed inset-x-0 top-0 z-50"
      >
        <div className="mx-auto flex h-full w-[min(calc(100%-3rem),1520px)] items-center justify-between gap-6 lg:w-[min(calc(100%-6rem),1520px)]">
          <Logo />
          <nav className="hidden items-center gap-[clamp(1rem,1.5vw,1.875rem)] xl:flex" aria-label="Main navigation">
            {navItems.map((item, index) => (
              <motion.a
                key={item}
                initial={false}
                animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : -8 }}
                transition={reduce ? { duration: 0 } : { duration: 0.45, delay: ready ? index * 0.035 : 0 }}
                href={navHref(item)}
                aria-current={active === item ? "location" : undefined}
                className="site-nav-link"
              >
                {item}
                {[1, 2, 3].includes(index) && <ChevronDown size={12} strokeWidth={2.25} aria-hidden="true" className="opacity-60" />}
              </motion.a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2.5">
            <button aria-label="Search" className="site-icon-button hidden md:grid"><Search size={18} /></button>
            <CallLink />
            <button onClick={() => setOpen(true)} aria-label="Open navigation" aria-expanded={open} className="site-icon-button grid xl:hidden"><Menu size={21} /></button>
          </div>
        </div>
      </motion.header>
      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-modal="true" aria-label="Navigation" className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-[var(--forest-dark)] text-white xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.3, ease: "easeOut" }}>
            <div className="mx-auto flex min-h-full w-[min(calc(100%-3rem),1520px)] flex-col pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:w-[min(calc(100%-6rem),1520px)]">
              <div className="flex h-[var(--header-height)] shrink-0 items-center justify-between"><div onClick={() => setOpen(false)}><Logo /></div><button autoFocus onClick={() => setOpen(false)} aria-label="Close navigation" className="site-icon-button grid"><X size={21} /></button></div>
              <nav className="my-auto flex flex-col py-4" aria-label="Mobile navigation">
                {navItems.map((item, index) => (
                  <motion.a
                    key={item}
                    href={navHref(item)}
                    aria-current={active === item ? "location" : undefined}
                    onClick={() => setOpen(false)}
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.32, delay: 0.08 + index * 0.04, ease: easeOut }}
                    className="display-font flex min-h-13 items-center border-b border-white/10 py-2 text-[22px] leading-tight transition-colors duration-200 hover:text-[#e3f56b] aria-[current]:text-[#e3f56b] sm:min-h-15 sm:text-[26px]"
                  >
                    {item}
                  </motion.a>
                ))}
              </nav>
              <CallLink full className="w-fit shrink-0" />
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
  trust: { enter: [0.275, 0.325], exit: [0.47, 0.515] },
  quality: { enter: [0.545, 0.59], exit: [0.67, 0.71] },
  technology: { enter: [0.74, 0.79] },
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

function HeroStatement({ progress, beat, lead, accent, text }: {
  progress: MotionValue<number>;
  beat: { enter?: HeroRange; exit?: HeroRange };
  lead: string;
  accent: string;
  text: string;
}) {
  const leadStyle = useHeroBeat(progress, beat);
  const accentStyle = useHeroBeat(progress, beat, 1);
  const textStyle = useHeroBeat(progress, beat, 2);
  return (
    <div className="motion-safe:[grid-area:1/1] motion-reduce:self-start">
      <p className="hero-title">
        <motion.span className="block motion-reduce:inline" style={leadStyle}>{lead}</motion.span>{" "}
        <motion.span className="hero-accent block motion-reduce:inline" style={accentStyle}>{accent}</motion.span>
      </p>
      <motion.p className="hero-text" style={textStyle}>{text}</motion.p>
    </div>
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
          className="w-full max-w-[46rem] motion-reduce:max-w-[66rem]"
        >
          <div className="grid items-end motion-reduce:gap-x-8 motion-reduce:gap-y-3 motion-reduce:lg:grid-cols-3">
            <div className="motion-safe:[grid-area:1/1] motion-reduce:lg:col-span-3">
              <motion.p style={company} className="hero-eyebrow">
                Kansuee Industries Pvt. Ltd.
              </motion.p>
              <h1 className="hero-title">
                <motion.span className="block" style={headline}>Manufacturer of</motion.span>{" "}
                <motion.span className="block" style={headline}>Reliable Hardware &amp;</motion.span>{" "}
                <motion.span className="hero-accent block" style={accent}>Stationery Solutions</motion.span>
              </h1>
            </div>
            <HeroStatement progress={copyProgress} beat={heroBeats.trust} lead="Built on" accent="Trust" text="Every roll carries our name, so we treat every order as a commitment. Distributors, manufacturers and institutions count on us for dependable products, steady supply and clear communication." />
            <HeroStatement progress={copyProgress} beat={heroBeats.quality} lead="Driven by" accent="Quality" text="Our manufacturing processes follow ISO 9001:2015 quality management standards. From raw film to finished roll, we pay close attention to adhesion, width and finish, so you know what to expect from each delivery." />
            <HeroStatement progress={copyProgress} beat={heroBeats.technology} lead="Powered by" accent="Technology" text="Modern winding, slitting and packing lines help us work with precision at scale. They support a broad range of tapes, and give us room to discuss sizes and specifications around your business." />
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

// Slot 1 is the large frame. Each photo wipes in from its own side.
const galleryWipes = ["inset(0% 0% 100% 0%)", "inset(0% 100% 0% 0%)", "inset(100% 0% 0% 0%)"];

function GalleryImage({ image, slot, sizes, className, onSelect }: {
  image: { src: string; alt: string };
  slot: number;
  sizes: string;
  className: string;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);
  const large = slot === 1;
  const transition = reduce ? { duration: 0 } : { duration: 1.2, ease: easeOut, delay: large ? 0 : 0.15 + slot * 0.08 };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onSelect}
      disabled={large}
      aria-label={large ? image.alt : `Move ${image.alt} to center`}
      initial="hidden"
      animate={reduce ? "shown" : undefined}
      whileInView="shown"
      viewport={{ once: true, amount: 0.2 }}
      className={`group relative block min-h-0 overflow-hidden rounded-2xl disabled:cursor-default ${className}`}
    >
      <motion.span className="absolute inset-0 block overflow-hidden rounded-2xl" variants={{ hidden: { clipPath: galleryWipes[slot] }, shown: { clipPath: "inset(0% 0% 0% 0%)" } }} transition={transition}>
        <motion.span className="absolute inset-0 block" variants={{ hidden: { scale: 1.22 }, shown: { scale: 1 } }} transition={reduce ? { duration: 0 } : { ...transition, duration: 1.6 }}>
          <motion.span className="absolute inset-x-0 -inset-y-[6%] block" style={{ y: reduce ? 0 : y }}>
            <AnimatePresence initial={false}>
              <motion.span
                key={image.src}
                className="absolute inset-0 block"
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.6, ease: easeOut }}
              >
                <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]" />
              </motion.span>
            </AnimatePresence>
          </motion.span>
        </motion.span>
        {!large && <span aria-hidden="true" className="gallery-hint"><Maximize2 size={15} strokeWidth={2.25} /></span>}
      </motion.span>
    </motion.button>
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
  function galleryImage(slot: number, sizes: string, className: string) {
    return <GalleryImage image={images[positions[slot]]} slot={slot} sizes={sizes} className={className} onSelect={() => swapWithCenter(slot)} />;
  }
  return (
    <section id="about" className="about-space overflow-clip">
      <div className={shell}>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <Kicker>About Kansuee</Kicker>
            <RisingTitle className="about-title" text="Reliable Adhesive Tapes And Stationery Solutions" accent="For Every Industry." />
          </div>
          <Reveal delay={0.2} className="lg:pb-1.5">
            <p className="section-text max-w-[34rem]">Our advanced manufacturing capabilities, quality processes and focus on innovation ensure reliable, high-performance products for diverse applications.</p>
            <a href="#products" className="btn btn-solid mt-6">Know More About Us <ArrowRight size={17} aria-hidden="true" /></a>
          </Reveal>
        </div>
        <div className="mt-9 grid grid-cols-2 gap-3 sm:h-[clamp(340px,40vw,600px)] sm:grid-cols-[1.85fr_1fr] sm:grid-rows-2 sm:gap-4 lg:mt-12 lg:gap-5">
          {galleryImage(1, "(max-width:639px) 100vw, 65vw", "col-span-2 aspect-[5/4] sm:col-span-1 sm:row-span-2 sm:aspect-auto")}
          {galleryImage(0, "(max-width:639px) 50vw, 35vw", "aspect-square sm:aspect-auto")}
          {galleryImage(2, "(max-width:639px) 50vw, 35vw", "aspect-square sm:aspect-auto")}
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.2 });
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 0.42, 0.58, 1], ["-4%", "0%", "0%", "4%"]);
  const photoScale = useTransform(scrollYProgress, [0, 0.42, 0.58, 1], [1.1, 1, 1, 1.1]);
  const clipPath = useBandReveal(sectionRef);

  return (
    <motion.section ref={sectionRef} aria-label="Kansuee at a glance" style={{ clipPath }} className="relative isolate overflow-hidden bg-[#00462d] py-14 sm:py-20 lg:py-24">
      <MotionImage src="/images/stats-factory.png" alt="" fill sizes="100vw" className="-z-30 object-cover object-center" style={reduceMotion ? { y: 0, scale: 1 } : { y: photoY, scale: photoScale }} />
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[#00482d]/55" />
      <Image src="/images/stats-overlay.png" alt="" fill sizes="100vw" className="-z-10 object-fill opacity-55" />
      <Image src="/images/stats-vignette.png" alt="" fill sizes="100vw" className="-z-10 object-fill" />
      <div className={`${shell} mb-12 text-center lg:mb-16`}>
        <Kicker centered light>Kansuee at a Glance</Kicker>
        <SectionTitle className="mx-auto max-w-[16em] text-white!" text="The Scale Behind Every Order." />
        <Reveal delay={0.1}><p className="section-text mx-auto mt-5 max-w-[42rem] text-white/85!">Years of manufacturing experience, a broad product range and an established distribution network stand behind everything we supply. Together they help us support businesses of different sizes, across many industries, with the same care.</p></Reveal>
      </div>
      <div ref={gridRef} className="mx-auto grid w-[min(calc(100%-2rem),1520px)] grid-cols-2 gap-x-4 gap-y-11 md:grid-cols-3 lg:grid-cols-6 lg:gap-x-0 lg:gap-y-0">
        {stats.map(([value, label], i) => (
          <div key={label} className="relative min-w-0 px-2 text-center lg:px-4 xl:px-6 lg:after:absolute lg:after:right-0 lg:after:top-5 lg:after:h-[76%] lg:after:w-px lg:after:bg-white/20 lg:last:after:hidden">
            <motion.div initial={false} animate={inView || reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }} transition={{ duration: reduceMotion ? 0 : 0.8, ease: easeOut, delay: reduceMotion ? 0 : i * 0.08 }}>
              <Image src={i === 5 ? "/images/stats-globe-new.png" : `/images/stats-icon-${i + 3}.png`} alt="" width={34} height={34} className="mx-auto mb-4 size-[34px] object-contain" />
              <div className="whitespace-nowrap text-[clamp(1.5rem,6.4vw,2.25rem)] font-extrabold leading-tight tracking-tight text-white tabular-nums lg:text-[clamp(1.375rem,2.5vw,2.5rem)]"><AnimatedCounter value={value} delay={i * 0.1} /></div>
              <span aria-hidden="true" className="mx-auto mt-3.5 block h-[3px] w-7 rounded-full bg-[var(--gold)]" />
              <div className="mx-auto mt-3.5 max-w-[11rem] text-balance text-[13px] font-semibold leading-[1.45] text-white/90">{label}</div>
            </motion.div>
          </div>
        ))}
      </div>
    </motion.section>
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
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 55%"] });
  const start = index * 0.07;
  const y = useTransform(scrollYProgress, [start, 0.83 + start], [72 + index * 28, 0]);
  const opacity = useTransform(scrollYProgress, [start, 0.6 + start], [0, 1]);

  return (
    <motion.div ref={ref} className="relative hover:z-20 focus-within:z-20 focus-within:opacity-100! sm:max-lg:last:col-span-2" style={reduce ? { y: 0, opacity: 1 } : { y, opacity }}>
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
      { title: "BOPP Packaging Tape", image: "/images/product-bopp-transparent.png", description: "Strong, durable and reliable tapes for packaging and sealing needs. Use them to close cartons, bundle goods and prepare shipments for storage and transport.", tapeModel: "packing" },
      { title: "Masking & Insulation Tapes", image: "/images/product-masking-new.png", description: "Versatile, high-performance tapes for industrial and general applications. Choose masking tape for clean edges and temporary holding, or insulation tape for electrical work.", tapeModel: "masking" },
      { title: "Stationery Products", image: "/images/product-third-new.png", description: "Everyday stationery essentials for offices, schools and institutions. A practical choice for desk, classroom and administrative work, with bulk orders welcome.", tapeModel: "blue" },
    ]
    : [
      // { title: "Stationery Products", image: "/images/product-notebooks-transparent.png", description: "Everyday stationery essentials for offices, schools and institutions." },
    ];

  return (
    <section id="products" className="section-space relative overflow-hidden">
      <div className={shellNarrow}>
        <div className="text-center">
          <Kicker centered>Our Product Divisions</Kicker>
          <SectionTitle className="mx-auto max-w-[18em]" text="Two Divisions. One" accent="Commitment To Quality." />
          <Reveal><p className="section-text mx-auto mt-5 max-w-[44rem]">A focused range of industrial adhesive tapes and everyday stationery, designed for businesses and institutions. Whether you are sealing cartons, protecting a surface or equipping an office, each product has a clear job to do. If you need a particular size or specification, our team can discuss it with you.</p></Reveal>
        </div>
        <div className="mx-auto mt-8 flex w-fit max-w-full overflow-hidden rounded-full border border-[#89a99a]" aria-label="Product divisions">
          {(["hardware", "stationery"] as const).map((tab) => (
            <button key={tab} type="button" aria-pressed={division === tab} onClick={() => setDivision(tab)} className={`relative isolate flex items-center justify-center gap-2 px-4 py-3 text-[13px] font-bold transition-colors sm:px-7 sm:text-sm ${division === tab ? "text-white" : "text-[var(--forest)] hover:bg-[#eef5ef]"}`}>
              {division === tab && <motion.span layoutId="product-tab-indicator" className="absolute inset-0 -z-10 rounded-full bg-[var(--forest)]" transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }} />}
              <Image src={tab === "hardware" ? "/images/product-tape-icon.png" : "/images/product-notebook-icon.png"} alt="" width={18} height={18} className={`size-4 object-contain ${division === tab ? "brightness-0 invert" : "brightness-0 saturate-100 [filter:brightness(0)_saturate(100%)_invert(24%)_sepia(41%)_saturate(1591%)_hue-rotate(114deg)_brightness(91%)_contrast(104%)]"}`} />
              {tab === "hardware" ? "Hardware Division" : "Stationery Division"}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
        <motion.div key={division} exit={{ opacity: 0, y: reduceMotion ? 0 : -10 }} transition={{ duration: reduceMotion ? 0 : 0.22 }} className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {products.map((product, i) => (
            <ProductScroll key={product.title} index={i}>
              <HoverTilt>
              <article className={`group relative flex h-full flex-col rounded-2xl border border-[#e3e9e4] px-7 pb-8 pt-10 shadow-[0_6px_20px_rgba(0,60,40,.07)] transition-[background-color,box-shadow] duration-500 hover:z-10 hover:bg-[#bbd701] hover:shadow-[0_14px_32px_rgba(0,60,40,.14)] focus-within:z-10 focus-within:bg-[#bbd701] ${touchProduct === product.title ? "bg-[#bbd701]" : "bg-white"}`}>
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-0 h-px origin-center scale-x-0 bg-gradient-to-r from-transparent via-white to-transparent transition-transform duration-500 group-hover:scale-x-100 group-focus-within:scale-x-100" />
                <button type="button" aria-label={`Preview ${product.title}`} aria-pressed={touchProduct === product.title} onClick={() => setTouchProduct(current => current === product.title ? null : product.title)} className="relative mb-8 h-[200px] w-full [@media(hover:hover)]:pointer-events-none">
                  <ProductVisual product={product} active={touchProduct === product.title} />
                </button>
                <h3 style={{ fontFamily: "var(--font-manrope), sans-serif" }} className="text-xl font-extrabold text-[var(--forest)]">{product.title}</h3>
                <p className="mt-3 text-[15px] leading-[1.65] text-[#425149]">{product.description}</p>
                <div className="mt-auto pt-6">
                  <a href="#contact" className="btn btn-solid btn-small">Explore Products <ArrowRight size={15} aria-hidden="true" /></a>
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

// Illustrative regions aligned to the pins in container-map.png.
// Each route curves from the Ahmedabad pin at (644, 252) to the region's pin.
const supplyRegions = [
  { name: "Middle East", x: 600, y: 230, route: "Q622 268 600 249" },
  { name: "United Kingdom", x: 456, y: 140, route: "Q540 262 456 160" },
  { name: "Southeast Asia", x: 727, y: 312, route: "Q706 262 727 331" },
  { name: "Southern Africa", x: 530, y: 408, route: "Q560 316 530 425" },
  { name: "Canada", x: 264, y: 175, route: "Q446 316 264 196" },
  { name: "Australia", x: 850, y: 430, route: "Q792 272 850 452" },
];

function buildRoutes(root: HTMLElement) {
  const select = gsap.utils.selector(root);
  return gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: root, start: "top 55%", end: "bottom 78%", scrub: 0.6, invalidateOnRefresh: true },
  })
    .fromTo(select("[data-route]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, stagger: 0.1 }, 0)
    .fromTo(select("[data-region]"), { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.1 }, 0.35);
}

function Reach() {
  const reduce = useReducedMotion();
  const mapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: mapRef, offset: ["start end", "end start"] });
  const mapScale = useTransform(scrollYProgress, [0, 0.42], [0.86, 1]);
  const mapY = useTransform(scrollYProgress, [0, 0.42], [48, 0]);
  const mapOpacity = useTransform(scrollYProgress, [0, 0.28], [0, 1]);
  useScrollScene(mapRef, reduce, buildRoutes);
  return (
    <section id="reach" className="section-space relative overflow-hidden bg-white">
      <div className={`${shell} grid items-center gap-10 lg:grid-cols-[minmax(0,0.38fr)_minmax(0,1fr)] lg:gap-8`}>
        <div className="min-w-0">
          <Kicker>Our Reach</Kicker>
          <SectionTitle className="max-w-[9em]" text="Connecting businesses across the world." />
          <Reveal>
            <p className="section-text mt-6 max-w-[27rem]">Explore our global supply and distribution network. From our manufacturing base in Ahmedabad, we serve customers across domestic and international markets. Speak to our team about lead times, export orders or becoming a distributor in your region.</p>
            <a href="#contact" className="btn btn-outline mt-8">View Locations</a>
          </Reveal>
        </div>

        <div className="min-w-0">
          <div ref={mapRef} className="relative aspect-[977/550]">
            <motion.div className="absolute inset-0" style={reduce ? { scale: 1, y: 0, opacity: 1 } : { scale: mapScale, y: mapY, opacity: mapOpacity }}>
              <Image
                src={siteAssets.map}
                alt="Global manufacturing and supply location map"
                fill
                sizes="(max-width:1024px) 100vw, 72vw"
                className="object-contain object-center"
              />
              <svg
                viewBox="0 0 977 550"
                className="pointer-events-none absolute inset-0 h-full w-full"
                role="img"
                aria-label="Illustrative supply regions: Canada, United Kingdom, Middle East, Southeast Asia, Southern Africa and Australia. Manufacturing base in Ahmedabad."
              >
                {supplyRegions.map(({ name, route }) => (
                  <path key={name} data-route d={`M644 252 ${route}`} pathLength={1} strokeDasharray={1} fill="none" stroke="#005438" strokeWidth={2} />
                ))}
                {supplyRegions.map(({ name, x, y }) => {
                  const width = Math.max(name.length * 8 + 16, 114);
                  return (
                    <g key={name} data-region className="hidden sm:block" transform={`translate(${x - width / 2}, ${y + 21})`}>
                      <rect width={width} height={42} rx={6} fill="white" stroke="#dce7df" />
                      <text x={width / 2} y={17} textAnchor="middle" fill="#174631" fontSize={13} fontWeight={700} fontFamily="var(--font-manrope), sans-serif">{name}</text>
                      <text x={width / 2} y={33} textAnchor="middle" fill="#59615c" fontSize={11.5} fontFamily="var(--font-manrope), sans-serif">Supply Locations</text>
                    </g>
                  );
                })}
              </svg>
            </motion.div>
          </div>
          <ul className="mt-5 flex flex-wrap gap-2 sm:hidden">
            {supplyRegions.map(({ name }) => <li key={name} className="rounded-full border border-[#dce7df] bg-[var(--mist)] px-3.5 py-1.5 text-[13px] font-semibold text-[#174631]">{name}</li>)}
          </ul>
          <Reveal className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3 text-[13px] text-[#425149]">
            <span className="flex items-center gap-2.5">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[rgba(0,107,63,1)]">
                <Image src={siteAssets.reachIcons.supply} alt="" width={8} height={10} className="h-[12px] w-[9px] object-contain" />
              </span>
              Manufacturing Base
            </span>
            <span className="flex items-center gap-2.5">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[rgba(253,203,8,1)]">
                <Image src={siteAssets.reachIcons.manufacturing} alt="" width={8} height={10} className="h-[12px] w-[9px] object-contain" />
              </span>
              Supply Locations
            </span>
            <span className="text-xs text-[#6e7772] lg:ml-auto">Illustrative network pins – locations to be confirmed.</span>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const testimonials = [
  { name: "Rajesh Kulkarni", role: "Managing Partner, Western Pack Distributors", review: "Consistent adhesive strength and reliable dispatch schedules have made Kansuee our primary BOPP packaging tape supplier across western India." },
  { name: "Anita Mehta", role: "Procurement Head, Apex Office Supplies", review: "Kansuee consistently delivers dependable quality across masking and stationery products. Their responsive team makes repeat ordering simple and reliable." },
  { name: "Sanjay Patel", role: "Operations Director, Prime Industrial Solutions", review: "The product consistency, professional packaging and dependable lead times give us confidence when planning demanding industrial requirements." },
  { name: "Nisha Shah", role: "Director, Metro Trade Corporation", review: "From product guidance to after-sales support, Kansuee has been a dependable partner. Their team understands our specifications and responds quickly." },
  { name: "Vikram Desai", role: "Founder, National Packaging Network", review: "Reliable supply, strong adhesive performance and transparent communication have made Kansuee an important long-term partner for our distribution network." },
];

function Testimonials() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const move = (step: number) => setActive((current) => (current + step + testimonials.length) % testimonials.length);

  return (
    <section id="testimonials" className="section-space overflow-clip bg-white">
      <div className="mx-auto w-[min(calc(100%-3rem),1320px)] lg:w-[min(calc(100%-6rem),1320px)]">
        <div className="text-center">
          <Reveal><p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--forest)]">Client Testimonials</p></Reveal>
          <RisingTitle className="testimonial-title" text="Trusted by Clients, Proven by Results" />
          <Reveal delay={0.1}><p className="section-text mx-auto mt-4 max-w-[36rem]">Hear from our valued customers who rely on Kansuee for quality, consistency and service.</p></Reveal>
        </div>

        <div className="tm-grid">
          <Reveal className="tm-rail">
            {testimonials.map((person, i) => (
              <button key={person.name} type="button" onClick={() => setActive(i)} aria-label={`Read review by ${person.name}`} aria-pressed={active === i} className="tm-avatar">
                <Image src={`/images/testimonial-${i + 1}.png`} alt="" width={160} height={160} className="h-full w-full rounded-full object-cover" />
              </button>
            ))}
          </Reveal>

          <Reveal delay={0.08} className="tm-review">
            <motion.div
              className="tm-card flex h-full touch-pan-y flex-col p-5 sm:p-7"
              onPanEnd={(event, info) => {
                if ((event as globalThis.PointerEvent).pointerType !== "touch") return;
                if (Math.abs(info.offset.x) > 45 && Math.abs(info.offset.x) > Math.abs(info.offset.y)) move(info.offset.x < 0 ? 1 : -1);
              }}
            >
              <span role="img" aria-label="Rated 5 out of 5 stars" className="text-lg leading-none tracking-[0.4em] text-[#f3b800]">★★★★★</span>
              <Quote aria-hidden="true" size={26} className="mt-4 rotate-180 fill-current text-[#cfe0d6]" strokeWidth={0} />
              {/* Every review shares one grid cell, so the card keeps the height of the longest. */}
              <div className="mt-3 grid flex-1">
                {testimonials.map((person, i) => (
                  <motion.figure
                    key={person.name}
                    aria-hidden={active !== i}
                    initial={false}
                    animate={{ opacity: active === i ? 1 : 0, x: active === i || reduce ? 0 : i < active ? -36 : 36 }}
                    transition={{ duration: reduce ? 0 : active === i ? 0.5 : 0.25, ease: easeOut, delay: active === i && !reduce ? 0.12 : 0 }}
                    className={`flex flex-col [grid-area:1/1] ${active === i ? "" : "pointer-events-none"}`}
                  >
                    <blockquote className="text-[15px] leading-[1.7] text-[var(--forest)] sm:text-base sm:leading-[1.7]">{person.review}</blockquote>
                    <figcaption className="mt-auto pt-5">
                      <div className="border-t border-[#dfe6e2] pt-4">
                        <div className="border-l-[3px] border-[var(--gold)] pl-4">
                          <strong className="block text-base font-bold leading-snug text-[var(--forest)]">{person.name}</strong>
                          <span className="mt-0.5 block text-[13px] leading-snug text-[#59615c]">{person.role}</span>
                        </div>
                      </div>
                    </figcaption>
                  </motion.figure>
                ))}
              </div>
              <p className="sr-only" aria-live="polite">Review by {testimonials[active].name}</p>
            </motion.div>
          </Reveal>

          <Reveal delay={0.16} className="tm-middle">
            <div className="group relative min-h-[190px] overflow-hidden rounded-2xl bg-[#0d3b26]">
              <Image src="/images/tapes-showcase.png" alt="Kansuee BOPP, masking, aluminium foil and electrical tapes" fill sizes="(max-width:767px) 100vw, (max-width:1023px) 50vw, 32vw" className="scale-[1.06] object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.12]" />
            </div>
            <div className="tm-stats">
              <div>
                <Truck aria-hidden="true" className="mx-auto text-[var(--forest)]" size={24} strokeWidth={1.8} />
                <strong><AnimatedCounter value="98%" /></strong>
                <span>On-Time Delivery Rate</span>
              </div>
              <div>
                <Users aria-hidden="true" className="mx-auto text-[var(--forest)]" size={24} strokeWidth={1.8} />
                <strong><AnimatedCounter value="5,000+" delay={0.1} /></strong>
                <span>Customers Served</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.24} className="tm-help">
            <Image src="/images/chat-support.png" alt="" width={48} height={48} className="size-11 object-contain" />
            <h3 style={{ fontFamily: "var(--font-manrope), sans-serif" }} className="mt-5 text-[21px] font-extrabold leading-[1.25]">Need Help Choosing the Right Product?</h3>
            <p className="mb-7 mt-3 max-w-[24rem] text-sm leading-[1.65] text-white/85">Our team is always ready with expert guidance, product details and after-sales support.</p>
            <a href="#contact" className="btn btn-small tm-help-link">Contact Support <ArrowRight size={15} aria-hidden="true" /></a>
            <span aria-hidden="true" className="tm-ring" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const reduceMotion = useReducedMotion();
  const [collapsed, setCollapsed] = useState<number[]>([2, 3, 4, 5]);
  const twoColumns = useSyncExternalStore(subscribeToTwoColumns, hasTwoColumns, serverTwoColumns);
  const columns = twoColumns ? [[0, 2, 4], [1, 3, 5]] : [[0, 1, 2, 3, 4, 5]];
  const faqItems = [
    ["What products does Kansuee Industries manufacture?", "We manufacture BOPP packaging tapes, masking tapes, electrical insulation tapes, surface protection films and stationery products."],
    ["Do you provide private labelling and OEM manufacturing?", "Yes, we provide private labelling and OEM manufacturing solutions for business requirements."],
    ["How can I become an authorized distributor for Kansuee brands?", "Contact our team with your business details and market profile to explore distributor opportunities."],
    ["What quality standards do your manufacturing facilities follow?", "Our manufacturing processes follow ISO 9001:2015 quality management standards."],
    ["What is the typical lead time for bulk and export orders?", "Lead times depend on product type, order quantity and shipping destination. Contact our team for an estimated schedule."],
    ["Do you offer customized sizes or specifications?", "Yes, customized product specifications can be discussed according to your business requirements."],
  ];

  return (
    <section id="faq" className="faq-space relative overflow-clip">
      <Image src="/images/faq-curve-left.png" alt="" aria-hidden="true" width={394} height={186} className="pointer-events-none absolute left-0 top-0 h-auto w-[24%] max-w-[394px]" />
      <Image src="/images/faq-curve-right.png" alt="" aria-hidden="true" width={394} height={186} className="pointer-events-none absolute right-0 top-0 h-auto w-[24%] max-w-[394px]" />

      <div className="relative z-10 mx-auto w-[min(calc(100%-3rem),1276px)] lg:w-[min(86%,1276px)]">
        <div className="text-center">
          <Reveal><p className="text-xs font-extrabold uppercase tracking-[0.32em] text-[var(--forest)]">FAQs</p></Reveal>
          <RisingTitle className="faq-title" text="Got Questions?" accent="We Have Answers." />
          <Reveal delay={0.1}><p className="mx-auto mt-3 max-w-[32rem] text-sm leading-[1.6] text-[#5f6963]">Quick answers to common queries about our products, manufacturing, distribution and OEM services.</p></Reveal>
        </div>

        {/* Two independent columns: opening an answer never moves the other side.
            Phones get one column, so reading and keyboard order both run 1 to 6. */}
        <div className="faq-columns">
          {columns.map((items, column) => (
            <div key={column} className="faq-column">
              {items.map((i) => {
                const [question, answer] = faqItems[i];
                const open = !collapsed.includes(i);
                return (
                  <Reveal key={question} delay={column * 0.07}>
                    <div className="faq-card" data-open={open}>
                      <h3>
                        <button type="button" id={`faq-question-${i}`} className="faq-question" aria-expanded={open} aria-controls={`faq-answer-${i}`} onClick={() => setCollapsed(current => current.includes(i) ? current.filter(n => n !== i) : [...current, i])}>
                          {question}
                          <span aria-hidden="true" className="faq-toggle" />
                        </button>
                      </h3>
                      <motion.div
                        id={`faq-answer-${i}`}
                        role="region"
                        aria-labelledby={`faq-question-${i}`}
                        aria-hidden={!open}
                        initial={false}
                        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.38, ease: easeOut }}
                        className="overflow-hidden"
                      >
                        <p className="pr-12 pt-2 text-sm leading-[1.6] text-[#5f6963]">{answer}</p>
                      </motion.div>
                      <Image src="/images/faq-card-corner.png" alt="" aria-hidden="true" width={102} height={35} className="pointer-events-none absolute bottom-0 right-0 h-auto w-[68px]" />
                    </div>
                  </Reveal>
                );
              })}
            </div>
          ))}
        </div>

        <Reveal delay={0.08}>
          <div className="faq-cta">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
              <p className="border-l-[3px] border-[var(--gold)] pl-3.5 text-lg font-extrabold leading-tight lg:whitespace-nowrap">Still have <span className="text-[#f7c400]">a question?</span></p>
              <p className="text-sm leading-[1.55] text-white/85 lg:border-l lg:border-white/20 lg:pl-6">Our team is here to help you with product, partnership, or OEM enquiries.</p>
            </div>
            <a href="#contact" className="btn btn-gold btn-small shrink-0">Contact Us <ArrowRight size={16} aria-hidden="true" /></a>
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
      <PageReady.Provider value={ready}>
      <MotionConfig reducedMotion="user" skipAnimations={reduceMotion}>
        <main>
          <motion.div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-[rgba(187,215,1,1)]" style={{ scaleX: reduceMotion ? scrollYProgress : scrollProgress }} />
          <Loader onComplete={() => setReady(true)} />
          <Navbar ready={ready} />
          <ScrollIndicator ready={ready} reduceMotion={reduceMotion} />
          <Hero ready={ready} />
          <div><About /></div>
          <div><Stats /></div>
          <div><Products /></div>
          <div><MissionStory reduceMotion={reduceMotion} /></div>
          <div><Reach /></div>
          <div><Testimonials /></div>
          <div><FAQ /></div>
          <div><Footer /></div>
        </main>
      </MotionConfig>
      </PageReady.Provider>
    </ReducedMotion.Provider>
  );
}
