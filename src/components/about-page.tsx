"use client";

import gsap from "gsap";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  Box,
  Building2,
  ChartLine,
  CircleCheck,
  ClipboardCheck,
  Factory,
  FileCheck,
  FlaskRound,
  Handshake,
  Layers,
  Play,
  SearchCheck,
  ShieldCheck,
  Toolbox,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { siteAssets } from "@/data/site-assets";
import { DivisionTabs, type Division } from "./division-tabs";
import type { TapeModel } from "./product-tape-preview";
import { useScrollScene } from "./scroll-scene";
import { easeOut, Reveal, SiteShell, useReducedMotion, viewport } from "./site-shell";

const ProductTapePreview = dynamic(() => import("./product-tape-preview"), { ssr: false });

type TitlePart = { text: string; accent?: boolean };

// Words rise out of their own line, once, when the heading scrolls into view.
function Title({ parts, className, as = "h2", ready = true }: { parts: TitlePart[]; className: string; as?: "h1" | "h2"; ready?: boolean }) {
  const reduce = useReducedMotion();
  const Heading = as === "h1" ? motion.h1 : motion.h2;
  let count = 0;
  const lines = parts.map((part) => part.text.split(" ").map((word) => ({ word, accent: part.accent, order: count++ })));
  return (
    <Heading className={className} initial="hidden" animate={reduce ? "shown" : undefined} whileInView={ready ? "shown" : undefined} viewport={viewport}>
      {lines.map((words, i) => (
        <span key={i} className="ab-line">
          {words.map(({ word, accent, order }) => (
            <span key={order}>
              <span className="ab-word">
                <motion.span
                  className={accent ? "ab-accent" : undefined}
                  variants={{ hidden: { y: "115%" }, shown: { y: "0%" } }}
                  transition={reduce ? { duration: 0 } : { duration: 0.9, ease: easeOut, delay: order * 0.045 }}
                >
                  {word}
                </motion.span>
              </span>{" "}
            </span>
          ))}
        </span>
      ))}
    </Heading>
  );
}

function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <Reveal><p className={`ab-label ${className}`}>{children}</p></Reveal>;
}

// A photo that wipes open, settles from a slight zoom and drifts with the scroll.
function Photo({ src, alt, sizes, from = "left" }: { src: string; alt: string; sizes: string; from?: "left" | "right" | "bottom" }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-1.2%", "1.2%"]);
  const closed = { left: "inset(0% 100% 0% 0%)", right: "inset(0% 0% 0% 100%)", bottom: "inset(100% 0% 0% 0%)" }[from];
  const transition = reduce ? { duration: 0 } : { duration: 1.2, ease: easeOut };
  return (
    // The frame is observed, since a fully clipped photo never counts as in view.
    <motion.div ref={ref} className="ab-photo" initial="hidden" animate={reduce ? "shown" : undefined} whileInView="shown" viewport={{ once: true, amount: 0.25 }}>
      <motion.div className="absolute inset-0" variants={{ hidden: { clipPath: closed }, shown: { clipPath: "inset(0% 0% 0% 0%)" } }} transition={transition}>
        <motion.div className="absolute inset-0" variants={{ hidden: { scale: 1.18 }, shown: { scale: 1 } }} transition={reduce ? transition : { ...transition, duration: 1.6 }}>
          <motion.div className="absolute inset-x-0 -inset-y-[1.2%]" style={{ y: reduce ? 0 : y }}>
            <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const copyOpacity = useTransform(scrollYProgress, [0.3, 0.85], [1, 0]);
  const enter = (delay: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: ready || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
    transition: reduce ? { duration: 0 } : { duration: 0.8, ease: easeOut, delay },
  });

  return (
    <section ref={ref} className="ab-hero">
      <motion.div className="absolute inset-0" style={{ y: reduce ? 0 : y }}>
        <motion.div className="absolute inset-0 origin-left" initial={{ scale: 1.08 }} animate={{ scale: ready || reduce ? 1 : 1.08 }} transition={{ duration: reduce ? 0 : 1.8, ease: easeOut }}>
          <Image src={siteAssets.aboutPage.hero} alt="Adhesive tape rolls beside a tape converting machine" fill preload sizes="100vw" quality={90} className="ab-hero-image" />
        </motion.div>
      </motion.div>
      <motion.div className="ab-container ab-hero-copy" style={reduce ? { y: 0, opacity: 1 } : { y: copyY, opacity: copyOpacity }}>
        <motion.p className="ab-hero-label" {...enter(0)}>About Kansuee</motion.p>
        <Title as="h1" ready={ready || reduce} className="ab-hero-title" parts={[{ text: "Manufacturer of Reliable Hardware &" }, { text: "Stationery Solutions", accent: true }]} />
        <motion.p className="ab-hero-text" {...enter(0.35)}>
          <span>Built on Trust</span><span>Driven by Quality</span><span>Powered by Technology</span>
        </motion.p>
        <motion.div {...enter(0.45)}>
          <a href="#contact" className="ab-hero-button">ENQUIRY NOW <ArrowRight aria-hidden="true" /></a>
        </motion.div>
      </motion.div>
    </section>
  );
}

const principles: [LucideIcon, string][] = [[Users, "Our People"], [Handshake, "Our Culture"], [ShieldCheck, "Our Commitment"]];

function Introduction() {
  const reduce = useReducedMotion();
  // The corners follow the photo's own reveal, so they never show without it.
  const corner = (delay: number) => ({
    variants: { hidden: { opacity: 0, scale: 0.6 }, shown: { opacity: 1, scale: 1 } },
    transition: reduce ? { duration: 0 } : { duration: 0.8, ease: easeOut, delay },
  });
  return (
    <section className="ab-intro">
      <div className="ab-intro-grid">
        <motion.div className="ab-team" initial="hidden" animate={reduce ? "shown" : undefined} whileInView="shown" viewport={{ once: true, amount: 0.25 }}>
          <motion.span aria-hidden="true" className="ab-corner ab-corner-top" {...corner(0.55)} />
          <motion.span aria-hidden="true" className="ab-corner ab-corner-bottom" {...corner(0.7)} />
          <Photo src={siteAssets.aboutPage.team} alt="Kansuee team members on the factory floor" sizes="(max-width:1023px) 100vw, 44vw" />
        </motion.div>
        <div>
          <Label>Company Introduction</Label>
          <Title className="ab-title" parts={[{ text: "The People Behind" }, { text: "Kansuee", accent: true }]} />
          <Reveal delay={0.1}><p className="ab-lead">At Kansuee Industries Pvt. Ltd., our people drive our purpose. Backed by technical expertise, collaborative teamwork, and a shared culture of accountability, our teams manufacture dependable adhesive tapes and stationery products that deliver lasting value to businesses and institutions.</p></Reveal>
          <ul className="ab-principles">
            {principles.map(([Icon, label], i) => (
              <li key={label}>
                <Reveal delay={0.15 + i * 0.1} className="ab-principle"><span><Icon aria-hidden="true" /></span>{label}</Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const overview = [
  "Established with a clear focus on industrial reliability, Kansuee Industries Pvt. Ltd. has grown into a trusted Indian manufacturer of adhesive tapes and everyday stationery products for domestic and global markets.",
  "Through our dedicated Hardware and Stationery Divisions, we supply BOPP packaging tapes, masking and insulation tapes, and institutional stationery engineered for consistent performance across commercial and industrial applications.",
  "Our modern manufacturing infrastructure combines high-speed coating and precision slitting machinery with skilled operators to ensure uniform adhesive strength, clean roll finish, and scalable\u00a0output.",
  "Guided by disciplined quality processes and a customer-first approach, we build long-term partnerships through dependable supply, responsive support, and timely dispatch.",
];

function FactoryVideo() {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="ab-video">
      <Photo src={siteAssets.aboutPage.factoryFloor} alt="Tape rolls moving along the production line" sizes="(max-width:1023px) 100vw, 29vw" from="bottom" />
      {playing ? (
        <video src={siteAssets.heroVideo} controls autoPlay muted playsInline aria-label="Factory overview" onEnded={() => setPlaying(false)} />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label="Play the factory overview video, 15 seconds">
          <span className="ab-play"><Play aria-hidden="true" /></span>
          <span aria-hidden="true" className="ab-video-bar"><span><Play /> 0:00 / 0:15</span><span>Factory Overview</span></span>
        </button>
      )}
    </div>
  );
}

function Overview() {
  return (
    <section className="ab-overview">
      <div className="ab-container ab-overview-grid">
        <div>
          <Label>Company Overview</Label>
          <Title className="ab-title ab-title-tight" parts={[{ text: "A Trusted Partner in" }, { text: "Adhesive & Stationery", accent: true }, { text: "Manufacturing" }]} />
          <Rule />
        </div>
        <div className="ab-overview-text">
          {overview.map((text, i) => <Reveal key={text} delay={i * 0.08}><p>{text}</p></Reveal>)}
        </div>
        <FactoryVideo />
      </div>
    </section>
  );
}

function Rule() {
  const reduce = useReducedMotion();
  return <motion.span aria-hidden="true" className="ab-rule" initial={{ scaleX: 0 }} animate={reduce ? { scaleX: 1 } : undefined} whileInView={{ scaleX: 1 }} viewport={viewport} transition={{ duration: reduce ? 0 : 0.8, ease: easeOut, delay: reduce ? 0 : 0.3 }} />;
}

type Product = { title: string; text: string; image: string; width: number; height: number; className: string; tapeModel?: TapeModel };
const divisions: Record<Division, Product[]> = {
  hardware: [
    { title: "BOPP Packaging Tape", text: "Strong, durable and reliable tapes for packaging and sealing needs.", image: siteAssets.aboutPage.boppTape, width: 588, height: 395, className: "ab-tape-bopp", tapeModel: "packing" },
    { title: "Masking Tapes", text: "Versatile, high-performance tapes for industrial and general applications.", image: "/images/product-masking-new.png", width: 1184, height: 1392, className: "ab-tape-masking", tapeModel: "masking" },
    { title: "Surface Protection Tapes", text: "Everyday stationery essentials for offices, schools and institutions.", image: "/images/product-third-new.png", width: 372, height: 241, className: "ab-tape-surface", tapeModel: "blue" },
  ],
  stationery: [
    { title: "Stationery Products", text: "Everyday stationery essentials for offices, schools and institutions.", image: "/images/product-notebooks-transparent.png", width: 444, height: 278, className: "ab-tape-stationery" },
  ],
};

// The homepage's hover effect: the photo gives way to a 3D roll that turns and pays out its tape.
function ProductImage({ product, tapped }: { product: Product; tapped: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const nearViewport = useInView(ref, { margin: "160px 0px", once: true });
  const reduce = useReducedMotion();
  const [previewVisible, setPreviewVisible] = useState(false);
  return (
    <div ref={ref} className="ab-product-image" data-preview={previewVisible && !reduce}>
      <Image src={product.image} alt={product.title} width={product.width} height={product.height} sizes="(max-width:1023px) 60vw, 20vw" />
      {product.tapeModel && nearViewport && !reduce && (
        <div className="ab-product-stage">
          <ProductTapePreview model={product.tapeModel} active={tapped} inPlace={product.tapeModel === "masking"} onVisibleChange={setPreviewVisible} />
        </div>
      )}
    </div>
  );
}

function Divisions() {
  const reduce = useReducedMotion();
  const [division, setDivision] = useState<Division>("hardware");
  const [active, setActive] = useState<number | null>(null);
  const [tapped, setTapped] = useState<number | null>(null);
  const products = divisions[division];

  return (
    <section className="ab-divisions">
      <div className="ab-center">
        <Label className="ab-label-small">Our Product Divisions</Label>
        <Title className="ab-title ab-title-wide" parts={[{ text: "Two Divisions. One" }, { text: "Commitment To Quality.", accent: true }]} />
        <Reveal delay={0.1}><p className="ab-lead ab-divisions-text">A focused range of industrial adhesive tapes and everyday stationery, designed for businesses and institutions.</p></Reveal>
        <Reveal delay={0.15}>
          <DivisionTabs className="ab-tabs" value={division} onChange={(id) => { setDivision(id); setTapped(null); setActive(null); }} />
        </Reveal>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={division} className="ab-products" data-count={products.length} exit={{ opacity: 0, y: reduce ? 0 : -12 }} transition={{ duration: reduce ? 0 : 0.2 }}>
          {products.map((product, i) => (
            <motion.article
              key={product.title}
              className={`ab-product ${product.className}`}
              data-active={active === i}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") setActive(i); }}
              onPointerLeave={(event) => { if (event.pointerType === "mouse") setActive(null); }}
              onClick={() => {
                const touch = window.matchMedia("(hover: none)").matches;
                const next = touch && tapped === i ? null : i;
                setActive(next);
                if (touch) setTapped(next);
              }}
              onFocus={() => setActive(i)}
              onBlur={() => { if (tapped !== i) setActive(null); }}
              initial={{ opacity: 0, y: 60 }}
              animate={reduce ? { opacity: 1, y: 0 } : undefined}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewport}
              transition={reduce ? { duration: 0 } : { duration: 0.85, ease: easeOut, delay: i * 0.12 }}
            >
              <ProductImage product={product} tapped={tapped === i} />
              <div className="ab-product-copy">
                <h3>{product.title}</h3>
                <span aria-hidden="true" className="ab-product-rule" />
                <p>{product.text}</p>
                <div className="ab-product-action"><div><Link href="/#products">Explore Products <span aria-hidden="true">→</span></Link></div></div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </AnimatePresence>
      <Image src="/images/product-curve.png" alt="" aria-hidden="true" width={340} height={175} className="ab-curve" />
    </section>
  );
}

const milestones: [LucideIcon, string, string][] = [
  [Building2, "Year 1", "Incorporation and establishment of Kansuee Industries Pvt. Ltd."],
  [Toolbox, "Year 2", "Expanded adhesive tape manufacturing and slitting capabilities."],
  [Factory, "Year 3", "Scaled production capacity to serve regional and national distributors."],
  [Layers, "Year 4", "Introduced Stationery Division and expanded specialty tape categories."],
  [ChartLine, "Year 5", "Upgraded automation, testing labs, and warehousing for wider markets."],
];

// The line runs from year to year with the scroll; each stop arrives as it is reached.
function buildJourney(root: HTMLElement) {
  const select = gsap.utils.selector(root);
  // Set first, so every stop also returns to its hidden state on the way back up.
  gsap.set(select("[data-stop]"), { scale: 0.4, opacity: 0 });
  gsap.set(select("[data-card]"), { y: 44, opacity: 0 });
  gsap.set(select("[data-line]"), { "--drawn": 0 });
  return gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: root, start: "top 82%", end: "top 38%", scrub: 0.6, invalidateOnRefresh: true },
  })
    .to(select("[data-line]"), { "--drawn": 1, duration: 1 }, 0)
    .to(select("[data-stop]"), { scale: 1, opacity: 1, duration: 0.18, stagger: 0.19, ease: "back.out(1.6)" }, 0)
    .to(select("[data-card]"), { y: 0, opacity: 1, duration: 0.26, stagger: 0.18, ease: "power2.out" }, 0.04);
}

function Journey() {
  const ref = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  useScrollScene(listRef, reduce, buildJourney);
  return (
    <section ref={ref} className="ab-journey">
      <motion.div aria-hidden="true" className="absolute inset-x-0 -inset-y-[8%] -z-20" style={{ y: reduce ? 0 : y }}>
        <Image src={siteAssets.mission} alt="" fill sizes="(max-width:1023px) 200vw, 120vw" className="object-cover grayscale lg:object-fill" />
      </motion.div>
      <div aria-hidden="true" className="ab-journey-tint" />
      <div className="ab-center">
        <Label className="ab-label-gold">Our Journey</Label>
        <Title className="ab-title ab-title-light" parts={[{ text: "Milestones That Shaped Us" }]} />
        <Reveal delay={0.1}><p className="ab-journey-text">A look at our steady growth, manufacturing expansion, and product evolution over the years.</p></Reveal>
      </div>
      <ol ref={listRef} className="ab-container ab-timeline">
        <li aria-hidden="true" data-line className="ab-timeline-line" />
        {milestones.map(([Icon, year, text]) => (
          <li key={year} className="ab-milestone">
            <span data-stop className="ab-stop"><Icon aria-hidden="true" /></span>
            <div data-card className="ab-milestone-card"><h3>{year}</h3><p>{text}</p></div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const certifications: [LucideIcon, string, string][] = [
  [ShieldCheck, "ISO 9001:2015", "Quality Management System"],
  [FlaskRound, "In-House QC Lab", "Peel, Tack & Tensile Testing"],
  [FileCheck, "Batch Audit", "Verified Pre-Dispatch QC Reports"],
  [FileCheck, "Batch Audit", "Verified Pre-Dispatch QC Reports"],
];
const processSteps: [LucideIcon, string][] = [
  [Box, "Raw Material Inspection"],
  [SearchCheck, "In-Process Quality Checks"],
  [FlaskRound, "Product Testing"],
  [ClipboardCheck, "Final Inspection & Dispatch"],
];

function Quality() {
  return (
    <section className="ab-quality">
      <div className="ab-container ab-quality-grid">
        <div>
          <Label>Certifications &amp; Quality Assurance</Label>
          <Title className="ab-quality-title" parts={[{ text: "Certified Processes." }, { text: "Consistent Quality.", accent: true }]} />
          <Reveal delay={0.1}><p className="ab-quality-text">We adhere to structured quality management standards and maintain rigorous inspection at every stage of production to deliver reliable, high-performance products.</p></Reveal>
          <ul className="ab-certificates">
            {certifications.map(([Icon, title, text], i) => (
              <li key={i}>
                <Reveal delay={i * 0.09} className="h-full">
                  <div className="ab-certificate"><span><Icon aria-hidden="true" /></span><h3>{title}</h3><p>{text}</p></div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
        <Photo src={siteAssets.aboutPage.qualityLab} alt="Quality technician running a tensile test on tape" sizes="(max-width:1023px) 100vw, 37vw" from="right" />
      </div>
      <Reveal className="ab-container">
        <div className="ab-process">
          <h3><span><CircleCheck aria-hidden="true" /></span>Our Quality Process</h3>
          <ol>
            {processSteps.map(([Icon, label], i) => (
              <li key={label}>
                <Reveal delay={0.15 + i * 0.12} className="ab-step"><span><Icon aria-hidden="true" /></span>{label}</Reveal>
                {i < processSteps.length - 1 && <span aria-hidden="true" className="ab-step-arrow">→</span>}
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </section>
  );
}

export function AboutPage() {
  return (
    <SiteShell page="about">
      {({ ready }) => (
        <div className="ab">
          <Hero ready={ready} />
          <Introduction />
          <Overview />
          <Divisions />
          <Journey />
          <Quality />
        </div>
      )}
    </SiteShell>
  );
}
