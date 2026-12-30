"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import {
  divisionHref,
  findDivision,
  productDivisions,
  productHref,
} from "@/data/products";
import { BrandPromises, Label, ProductCards, Title } from "./page-parts";
import { ProductModal } from "./product-modal";
import { ProductsHero } from "./products-hero";
import { Reveal, SiteShell } from "./site-shell";

export function DivisionsPage() {
  return (
    <SiteShell page="products">
      {({ ready }) => (
        <div className="ab pd">
          <ProductsHero ready={ready} photo="hardware" label="Our Brand / Products" title={[{ text: "Adhesive Tapes & Stationery", accent: 3 }, { text: "Solutions", accent: true }]} text={<BrandPromises />} />
          <section className="pd-divisions">
            <div className="ab-center">
              <Label className="pd-divisions-label">Our Product Divisions</Label>
              <Title className="ab-title pd-divisions-title" parts={[{ text: "Two Divisions. One Commitment To Quality." }]} />
              <Reveal delay={0.1}><p className="pd-divisions-text">A focused range of industrial adhesive tapes and everyday stationery, designed for businesses and institutions.</p></Reveal>
            </div>
            <div className="pd-division-grid">
              {productDivisions.map((division, i) => (
                <Reveal key={division.slug} delay={i * 0.12}>
                  <Link href={divisionHref(division)} className="pd-division" data-division={division.slug}>
                    <Image src={`/images/products/division-${division.slug}.webp`} alt="" fill sizes="(max-width:767px) 100vw, 45vw" />
                    <h3>{division.name}</h3>
                    <span className="pd-division-button">Explore Products <ArrowRight aria-hidden="true" /></span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>
        </div>
      )}
    </SiteShell>
  );
}

/**
 * A division's listing. It stays in place while a product's own address
 * (/products/hardware/masking-tapes) opens that product over it.
 */
export function DivisionPage({ slug }: { slug: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const division = findDivision(slug);
  const listing = division && divisionHref(division);
  const product = division?.products.find((item) => productHref(division, item) === pathname);

  // Closing goes back to the listing the visitor came from. After a direct visit there is none, so it opens it.
  const cameFromListing = useRef(false);
  const last = useRef(pathname);
  useEffect(() => {
    cameFromListing.current = last.current === listing && pathname !== listing;
    last.current = pathname;
  }, [pathname, listing]);

  if (!division || !listing) return null;
  const close = () => {
    if (cameFromListing.current) router.back();
    else router.replace(listing, { scroll: false });
  };
  const cards = division.products.map((product) => ({ ...product.image, image: product.image.src, title: product.name, text: product.summary, href: productHref(division, product) }));
  return (
    <SiteShell page="products">
      {({ ready }) => (
        <div className="ab pd">
          <ProductsHero ready={ready} photo={division.slug} label={division.hero.label} title={[{ text: division.hero.title }, { text: division.hero.accent, accent: true }]} text={division.hero.text} />
          <section className="ab-divisions pd-listing">
            <div className="ab-center">
              <Label className="ab-label-small">Our Product Divisions</Label>
              <Title className="ab-title ab-title-wide" parts={[{ text: "Explore Our" }, { text: division.listing.accent, accent: true }]} />
              <Reveal delay={0.1}><p className="ab-lead ab-divisions-text">{division.listing.text}</p></Reveal>
            </div>
            <div className="ab-products">
              <ProductCards products={cards} listing />
            </div>
            <Image src="/images/product-curve.png" alt="" aria-hidden="true" width={340} height={175} className="ab-curve" />
          </section>
          <AnimatePresence>
            {product && <ProductModal key={product.slug} division={division} product={product} ready={ready} onClose={close} />}
          </AnimatePresence>
        </div>
      )}
    </SiteShell>
  );
}
