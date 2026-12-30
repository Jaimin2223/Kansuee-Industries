"use client";

import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  Box,
  CircleCheck,
  ClipboardCheck,
  FileCheck,
  FlaskRound,
  Handshake,
  Play,
  SearchCheck,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { aboutHome, aboutPages, findAboutPage, type AboutSlug } from "@/data/about-pages";
import { productDivisions, productHref } from "@/data/products";
import { siteAssets } from "@/data/site-assets";
import type { Division } from "./division-tabs";
import { BrandPromises, EnquiryButton, Label, PageHero, Title } from "./page-parts";
import { useScrollScene } from "./scroll-scene";
import { easeOut, Reveal, SiteShell, useReducedMotion, viewport } from "./site-shell";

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
  return (
    <PageHero
      ready={ready}
      image={siteAssets.aboutPage.hero}
      alt="Adhesive tape rolls beside a tape converting machine"
      label="About Kansuee"
      title={[{ text: "Manufacturer of Reliable Hardware &" }, { text: "Stationery Solutions", accent: true }]}
      text={<BrandPromises />}
      actions={<EnquiryButton />}
    />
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

const milestones: [year: string, text: string][] = [
  ["2016", "Incorporation and establishment of Kansuee Industries Pvt. Ltd."],
  ["2016", "Expanded adhesive tape manufacturing and slitting capabilities."],
  ["2016", "Scaled production capacity to serve regional and national distributors."],
  ["2026", "Introduced Stationery Division and expanded specialty tape categories."],
  ["2026", "Upgraded automation, testing labs and warehousing for wider markets."],
];

// The line runs down from year to year with the scroll; each stop arrives as it is reached.
function buildJourney(root: HTMLElement) {
  const select = gsap.utils.selector(root);
  const phone = window.innerWidth < 1024; // Every card is on the right there.
  const side = (i: number) => (i % 2 || phone ? 1 : -1);
  // Set first, so every stop also returns to its hidden state on the way back up.
  gsap.set(select("[data-stop]"), { scale: 0.4, opacity: 0 });
  gsap.set(select("[data-card]"), { x: (i: number) => side(i) * 48, opacity: 0 });
  gsap.set(select("[data-line]"), { scaleY: 0, transformOrigin: "50% 0%" });
  return gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: root, start: "top 86%", end: "bottom 88%", scrub: 0.6, invalidateOnRefresh: true },
  })
    .to(select("[data-line]"), { scaleY: 1, duration: 1 }, 0)
    .to(select("[data-stop]"), { scale: 1, opacity: 1, duration: 0.18, stagger: 0.19, ease: "back.out(1.6)" }, 0)
    .to(select("[data-card]"), { x: 0, opacity: 1, duration: 0.24, stagger: 0.18, ease: "power2.out" }, 0.03);
}

function Journey() {
  const ref = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"]);
  useScrollScene(listRef, reduce, buildJourney);
  return (
    <section ref={ref} className="aj">
      <motion.div aria-hidden="true" className="aj-photo" style={{ y: reduce ? 0 : y }}>
        <Image src={siteAssets.aboutPage.journey} alt="" fill sizes="(max-width:1023px) 200vw, 100vw" />
      </motion.div>
      <div className="ab-center">
        <Label>Our Journey</Label>
        <Title className="aj-title" parts={[{ text: "Milestones That Shaped Us" }]} />
        <Reveal delay={0.1}><p className="aj-text">A look at our steady growth, manufacturing expansion, and product evolution over the years.</p></Reveal>
      </div>
      <ol ref={listRef} className="aj-timeline">
        <li aria-hidden="true" data-line className="aj-line" />
        {milestones.map(([year, text], i) => (
          <li key={i} className="aj-milestone">
            <span data-stop className="aj-stop"><span><small>Year</small> {year}</span></span>
            <div data-card className="aj-side"><p className="aj-card">{text}</p></div>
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

const verticals: Record<Division, { intro: string; lead?: string; outro: string }> = {
  hardware: {
    intro: "Under the Hardware Division, Kansuee Industries manufactures and supplies a wide range of high-quality adhesive tapes for diverse industrial and commercial applications, including:",
    outro: "Our adhesive tape solutions are designed to provide reliable bonding, durability and consistent performance across various applications.",
  },
  stationery: {
    intro: "The Stationery Division offers a range of everyday stationery essentials designed for offices, schools, institutions and businesses.",
    lead: "Our product range includes:",
    outro: "Our stationery products focus on everyday convenience, dependable quality and practical usability.",
  },
};
// The design's own order.
const productOrder = ["bopp-self-adhesive-tapes", "masking-tapes", "double-sided-tapes"];
const place = (slug: string) => (productOrder.indexOf(slug) + productOrder.length + 1) % (productOrder.length + 1);

function Verticals() {
  const reduce = useReducedMotion();
  return (
    <section className="av">
      <Title className="av-title" parts={[{ text: "Our Brands & Business Verticals" }]} />
      <Reveal delay={0.1}><p className="av-lead">Kansuee Industries operates through two specialised business divisions, delivering reliable products and solutions for industrial, commercial and everyday applications.</p></Reveal>
      {productDivisions.map((division) => {
        const { intro, lead, outro } = verticals[division.slug];
        return (
          <article key={division.slug} className="av-division">
            <Reveal><h3>{division.name}</h3></Reveal>
            <Reveal delay={0.06}><p>{intro}</p></Reveal>
            {lead && <Reveal delay={0.1}><p className="av-range">{lead}</p></Reveal>}
            <motion.ul initial="hidden" animate={reduce ? "shown" : undefined} whileInView="shown" viewport={viewport} transition={{ staggerChildren: reduce ? 0 : 0.07, delayChildren: reduce ? 0 : 0.1 }}>
              {[...division.products].sort((a, b) => place(a.slug) - place(b.slug)).map((product) => (
                <motion.li key={product.slug} variants={{ hidden: { opacity: 0, x: -18 }, shown: { opacity: 1, x: 0 } }} transition={reduce ? { duration: 0 } : { duration: 0.6, ease: easeOut }}>
                  <Link href={productHref(division, product)}>{product.name}<ArrowRight aria-hidden="true" /></Link>
                </motion.li>
              ))}
            </motion.ul>
            <Reveal><p>{outro}</p></Reveal>
          </article>
        );
      })}
    </section>
  );
}

function Breadcrumbs({ slug }: { slug: AboutSlug }) {
  const first = slug === aboutPages[0].slug;
  return (
    <nav aria-label="Breadcrumb" className="ab-crumbs">
      <Reveal>
        <ol>
          <li><Link href="/">Home</Link></li>
          <li>{first ? "About Us" : <Link href={aboutHome}>About Us</Link>}</li>
          <li aria-current="page">{findAboutPage(slug)?.title}</li>
        </ol>
      </Reveal>
    </nav>
  );
}

const sections: Record<AboutSlug, () => ReactNode> = {
  "company-overview": Overview,
  "company-introduction": Introduction,
  "our-journey": Journey,
  "certifications-quality-assurance": Quality,
  "brands-business-verticals": Verticals,
};

/** One About Us page: the shared hero, then that page's own section. */
export function AboutPage({ slug }: { slug: AboutSlug }) {
  const Section = sections[slug];
  return (
    <SiteShell page="about">
      {({ ready }) => (
        <div className="ab">
          <Hero ready={ready} />
          <div className="ab-body" data-section={slug}>
            <Breadcrumbs slug={slug} />
            <Section />
          </div>
        </div>
      )}
    </SiteShell>
  );
}
