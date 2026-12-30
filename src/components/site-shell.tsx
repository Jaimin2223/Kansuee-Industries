"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, MotionConfig, useScroll, useSpring } from "motion/react";
import { ChevronDown, Mail, MapPin, Menu, Phone, Search, X } from "lucide-react";
import { createContext, useContext, useEffect, useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { aboutHome } from "@/data/about-pages";
import { siteAssets } from "@/data/site-assets";
import { AboutMenu, MobileAboutMenu } from "./about-menu";
import { MobileProductMenu, ProductMenu } from "./product-menu";
import { ScrollIndicator } from "./scroll-indicator";

const navItems = ["Home", "About Us", "Products", "Industries Served", "Become a Distributor", "Private Labelling", "Gallery", "Contact Us"];

const motionQuery = "(prefers-reduced-motion: reduce)";
const ReducedMotion = createContext(false);
export const PageReady = createContext(false); // True once the loader has left the screen.
export const useReducedMotion = () => useContext(ReducedMotion);
const prefersReducedMotion = () => window.matchMedia(motionQuery).matches;
const serverMotionPreference = () => false;

function subscribeToMotionPreference(update: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

export const easeOut = [0.22, 1, 0.36, 1] as const;
export const viewport = { once: true, margin: "0px 0px -8% 0px" } as const;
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

export function Reveal({ children, className, delay }: {
  children: ReactNode; className?: string; delay?: number;
}) {
  const reduce = useReducedMotion();
  return <motion.div className={className} {...revealProps(reduce, delay)}>{children}</motion.div>;
}

export const shell = "mx-auto w-[min(calc(100%-3rem),1520px)] lg:w-[min(calc(100%-6rem),1520px)]";

// A compact heading whose words rise out of their own line, once.
export function RisingTitle({ text, accent, className = "" }: { text: string; accent?: string; className?: string }) {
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

const footerQuickLinks = [
  ["Home", "#home"],
  ["Become a Distributor", "#contact"],
  ["About Us", aboutHome],
  ["Private Labelling", "#contact"],
  ["Our Brands / Products", "/products"],
  ["Global Presence", "#reach"],
  ["Industries Served", "#contact"],
  ["Contact Us", "/contact-us"],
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

export type SitePage = "home" | "about" | "products" | "contact";
const CurrentPage = createContext<SitePage>("home");

// Sections of the home page that light up their menu item while scrolling.
const navTargets: Record<string, string> = { Home: "#home", "About Us": "#about", Products: "#products", "Contact Us": "#contact" };
const navPages: Record<string, string> = { "About Us": aboutHome, Products: "/products", "Contact Us": "/contact-us" };
const navHref = (item: string) => navPages[item] ?? navTargets[item] ?? "#contact";
const pageNavItem: Record<SitePage, string> = { home: "Home", about: "About Us", products: "Products", contact: "Contact Us" };

// The footer (#contact) is on every page. Other sections live on the home page.
function resolveHref(href: string, page: SitePage) {
  if (page === "home" || !href.startsWith("#") || href === "#contact") return href;
  return href === "#home" ? "/" : `/${href}`;
}

const MotionLink = motion.create(Link);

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
  const page = useContext(CurrentPage);
  return (
    <Link href={resolveHref("#home", page)} aria-label="Kansuee home" className="site-logo group">
      <Image src={siteAssets.logo} alt="Kansuee" width={98} height={68} loading="eager" fetchPriority="high" className="h-full w-auto object-contain transition-transform duration-500 motion-safe:group-hover:scale-[1.03]" />
    </Link>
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
  const page = useContext(CurrentPage);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | undefined>(pageNavItem[page]);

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
      if (page === "home") setActive(currentNavItem());
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [page]);

  return (
    <>
      <motion.header
        initial={{ y: -110 }}
        animate={{ y: ready ? 0 : -110 }}
        transition={{ duration: reduce ? 0 : 0.7, ease: easeOut }}
        data-page={page}
        data-scrolled={scrolled}
        className="site-header fixed inset-x-0 top-0 z-50"
      >
        <div className="mx-auto flex h-full w-[min(calc(100%-3rem),1520px)] items-center justify-between gap-6 lg:w-[min(calc(100%-6rem),1520px)]">
          <Logo />
          <nav className="hidden items-center gap-[clamp(1rem,1.5vw,1.875rem)] xl:flex" aria-label="Main navigation">
            {navItems.map((item, index) => {
              const link = (menu?: { open: boolean; id: string }) => (
                <MotionLink
                  key={item}
                  initial={false}
                  animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : -8 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.45, delay: ready ? index * 0.035 : 0 }}
                  href={resolveHref(navHref(item), page)}
                  aria-current={active === item ? (page === "home" ? "location" : "page") : undefined}
                  aria-expanded={menu?.open}
                  aria-controls={menu?.open ? menu.id : undefined}
                  className="site-nav-link"
                >
                  {item}
                  {[1, 2, 3].includes(index) && <ChevronDown size={12} strokeWidth={2.25} aria-hidden="true" className="site-nav-chevron" />}
                </MotionLink>
              );
              if (item === "About Us") return <AboutMenu key={item}>{link}</AboutMenu>;
              return item === "Products" ? <ProductMenu key={item}>{link}</ProductMenu> : link();
            })}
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
                {navItems.map((item, index) => {
                  const link = (
                    <MotionLink
                      key={item}
                      href={resolveHref(navHref(item), page)}
                      aria-current={active === item ? (page === "home" ? "location" : "page") : undefined}
                      onClick={() => setOpen(false)}
                      initial={reduce ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={reduce ? { duration: 0 } : { duration: 0.32, delay: 0.08 + index * 0.04, ease: easeOut }}
                      className="site-mobile-link display-font flex min-h-13 items-center border-b border-white/10 py-2 text-[22px] leading-tight transition-colors duration-200 hover:text-[#e3f56b] aria-[current]:text-[#e3f56b] sm:min-h-15 sm:text-[26px]"
                    >
                      {item}
                    </MotionLink>
                  );
                  const close = () => setOpen(false);
                  if (item === "About Us") return <MobileAboutMenu key={item} onNavigate={close}>{link}</MobileAboutMenu>;
                  return item === "Products" ? <MobileProductMenu key={item} onNavigate={close}>{link}</MobileProductMenu> : link;
                })}
              </nav>
              <CallLink full className="w-fit shrink-0" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Footer() {
  const page = useContext(CurrentPage);
  return (
    <footer id="contact" className="bg-[#1c1d19] text-white">
      <div className="h-1 bg-[#c6e000]" />
      <div className="mx-auto grid w-full max-w-[1180px] gap-12 px-6 py-12 sm:px-10 lg:grid-cols-[minmax(0,300px)_minmax(0,400px)_minmax(0,280px)] lg:items-start lg:justify-between lg:gap-6 lg:px-8 lg:py-[52px]">
        <Reveal>
          <div className="inline-flex bg-white p-1">
            <Link href={resolveHref("#home", page)} aria-label="Kansuee home" className="relative block h-[58px] w-[86px]">
              <Image src={siteAssets.logo} alt="Kansuee" fill sizes="86px" className="object-contain" />
            </Link>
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
              <Link key={label} href={resolveHref(href, page)} className="w-fit transition-[color,translate] duration-300 motion-safe:hover:translate-x-1 hover:text-[#c6e000]">{label}</Link>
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

// The intro plays on the first page a visitor opens, not on every page change.
let introPlayed = false;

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

// Back and forward return to where the visitor was. The pinned film rebuilds
// its scroll scene on arrival, which would otherwise reset the page to the top.
const lastScroll: Record<string, number> = {};
let traversedAt = -Infinity;
if (typeof window !== "undefined") {
  // Captured, because the router swaps the page inside its own popstate handler.
  window.addEventListener("popstate", () => { traversedAt = performance.now(); }, true);
}
const justTraversed = () => performance.now() - traversedAt < 1500;

function useScrollMemory() {
  const pathname = usePathname();
  // A layout effect stops listening before the router scrolls the next page to the top.
  useLayoutEffect(() => {
    let frame = 0;
    const saved = lastScroll[pathname];
    if (justTraversed() && saved) {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => window.scrollTo({ top: saved, behavior: "instant" }));
      });
    }
    const remember = () => { if (!justTraversed()) lastScroll[pathname] = window.scrollY; };
    window.addEventListener("scroll", remember, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", remember);
    };
  }, [pathname]);
}

// Everything the pages share: intro, header, scroll progress and footer.
export function SiteShell({ page, children }: {
  page: SitePage;
  children: (state: { ready: boolean; reduceMotion: boolean }) => ReactNode;
}) {
  const [ready, setReady] = useState(introPlayed);
  useScrollMemory();
  const { scrollYProgress } = useScroll();
  const scrollProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  // A single subscription keeps the initial HTML and first client render identical.
  const reduceMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, serverMotionPreference);

  function finishIntro() {
    introPlayed = true;
    setReady(true);
  }

  return (
    <CurrentPage.Provider value={page}>
      <ReducedMotion.Provider value={reduceMotion}>
        <PageReady.Provider value={ready}>
          <MotionConfig reducedMotion="user" skipAnimations={reduceMotion}>
            <main>
              <motion.div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-[rgba(187,215,1,1)]" style={{ scaleX: reduceMotion ? scrollYProgress : scrollProgress }} />
              {!ready && <Loader onComplete={finishIntro} />}
              <Navbar ready={ready} />
              <ScrollIndicator ready={ready} reduceMotion={reduceMotion} />
              {children({ ready, reduceMotion })}
              <div><Footer /></div>
            </main>
          </MotionConfig>
        </PageReady.Provider>
      </ReducedMotion.Provider>
    </CurrentPage.Provider>
  );
}
