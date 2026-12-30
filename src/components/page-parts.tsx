"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useInView, useScroll, useTransform } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { HoverTilt } from "./hover-tilt";
import { ProductPieces, type PieceEffect } from "./product-pieces";
import type { RollModel } from "./product-roll-preview";
import type { TapeModel } from "./product-tape-preview";
import { easeOut, Reveal, useReducedMotion, viewport } from "./site-shell";

// Pieces shared by the About Us and product pages. Styles: app/about-us/about-us.css.
const ProductTapePreview = dynamic(() => import("./product-tape-preview"), { ssr: false });
const ProductRollPreview = dynamic(() => import("./product-roll-preview"), { ssr: false });

/** accent colours the whole line, or the words from that position on. */
export type TitlePart = { text: string; accent?: boolean | number };

// Words rise out of their own line, once, when the heading scrolls into view.
export function Title({ parts, className, as = "h2", ready = true }: { parts: TitlePart[]; className: string; as?: "h1" | "h2"; ready?: boolean }) {
  const reduce = useReducedMotion();
  const Heading = as === "h1" ? motion.h1 : motion.h2;
  let count = 0;
  const lines = parts.map((part) => part.text.split(" ").map((word, i) => ({ word, accent: typeof part.accent === "number" ? i >= part.accent : part.accent, order: count++ })));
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

export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <Reveal><p className={`ab-label ${className}`}>{children}</p></Reveal>;
}

export function PageHero({ ready, image, alt, label, title, text, actions, className = "" }: {
  ready: boolean;
  image: string;
  alt: string;
  label: string;
  title: TitlePart[];
  text: ReactNode;
  actions: ReactNode;
  className?: string;
}) {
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
    <section ref={ref} className={`ab-hero ${className}`}>
      <motion.div className="absolute inset-0" style={{ y: reduce ? 0 : y }}>
        <motion.div className="absolute inset-0 origin-left" initial={{ scale: 1.08 }} animate={{ scale: ready || reduce ? 1 : 1.08 }} transition={{ duration: reduce ? 0 : 1.8, ease: easeOut }}>
          <Image src={image} alt={alt} fill preload sizes="100vw" quality={90} className="ab-hero-image" />
        </motion.div>
      </motion.div>
      <motion.div className="ab-container ab-hero-copy" style={reduce ? { y: 0, opacity: 1 } : { y: copyY, opacity: copyOpacity }}>
        <motion.p className="ab-hero-label" {...enter(0)}>{label}</motion.p>
        <Title as="h1" ready={ready || reduce} className="ab-hero-title" parts={title} />
        <motion.p className="ab-hero-text" {...enter(0.35)}>{text}</motion.p>
        <motion.div className="ab-hero-actions" {...enter(0.45)}>{actions}</motion.div>
      </motion.div>
    </section>
  );
}

export function BrandPromises() {
  return <><span>Built on Trust</span><span>Driven by Quality</span><span>Powered by Technology</span></>;
}

export function EnquiryButton() {
  return <a href="#contact" className="ab-hero-button">ENQUIRY NOW <ArrowRight aria-hidden="true" /></a>;
}

/** className sizes the photo. tapeModel or rollModel swaps it for a 3D roll on hover, pieces sets its parts moving. */
export type ProductCard = { title: string; text: string; image: string; width: number; height: number; className: string; href: string; tapeModel?: TapeModel; rollModel?: RollModel; pieces?: PieceEffect };

// The homepage's hover effect: the photo gives way to a 3D roll that turns and pays out its tape.
function ProductImage({ product, active, tapped, inPlace }: { product: ProductCard; active: boolean; tapped: boolean; inPlace: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const nearViewport = useInView(ref, { margin: "160px 0px", once: true });
  const reduce = useReducedMotion();
  const [previewVisible, setPreviewVisible] = useState(false);
  return (
    <div ref={ref} className="ab-product-image" data-preview={previewVisible && !reduce} data-pieces={reduce ? undefined : product.pieces}>
      <Image src={product.image} alt={product.title} width={product.width} height={product.height} sizes="(max-width:1023px) 60vw, 20vw" />
      {product.tapeModel && nearViewport && !reduce && (
        <div className="ab-product-stage">
          <ProductTapePreview model={product.tapeModel} active={tapped} inPlace={inPlace} onVisibleChange={setPreviewVisible} />
        </div>
      )}
      {product.rollModel && nearViewport && !reduce && (
        <div className="ab-product-stage">
          <ProductRollPreview model={product.rollModel} active={active} onVisibleChange={setPreviewVisible} />
        </div>
      )}
      {product.pieces && !reduce && <ProductPieces effect={product.pieces} image={product.image} />}
    </div>
  );
}

/** listing gives the cards the homepage's full hover effect and makes each one a link that opens over the listing. */
export function ProductCards({ products, listing = false }: { products: ProductCard[]; listing?: boolean }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const [tapped, setTapped] = useState<number | null>(null);
  return products.map((product, i) => {
    const card = (
      <motion.article
        key={product.title}
        className={`ab-product ${product.className}`}
        data-active={active === i}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setActive(i); }}
        onPointerLeave={(event) => { if (event.pointerType === "mouse") setActive(null); }}
        onClick={() => {
          if (listing) return; // The link opens the product.
          const touch = window.matchMedia("(hover: none)").matches;
          const next = touch && tapped === i ? null : i;
          setActive(next);
          if (touch) setTapped(next);
        }}
        onFocus={(event) => { if (!listing || event.target.matches(":focus-visible")) setActive(i); }}
        onBlur={() => { if (tapped !== i) setActive(null); }}
        initial={{ opacity: 0, y: 60 }}
        animate={reduce ? { opacity: 1, y: 0 } : undefined}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewport}
        transition={reduce ? { duration: 0 } : { duration: 0.85, ease: easeOut, delay: i * 0.12 }}
      >
        {listing && <Link href={product.href} scroll={false} aria-hidden="true" tabIndex={-1} className="ab-product-cover" />}
        <ProductImage product={product} active={active === i} tapped={tapped === i} inPlace={!listing && product.tapeModel === "masking"} />
        <div className="ab-product-copy">
          <h3>{product.title}</h3>
          <span aria-hidden="true" className="ab-product-rule" />
          <p>{product.text}</p>
          <div className="ab-product-action"><div><Link href={product.href} scroll={!listing}>Explore Products <span aria-hidden="true">→</span></Link></div></div>
        </div>
      </motion.article>
    );
    return listing ? <HoverTilt key={product.title}>{card}</HoverTilt> : card;
  });
}
