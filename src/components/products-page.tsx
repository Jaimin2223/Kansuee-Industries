"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  divisionHref,
  findDivision,
  productDivisions,
  productHref,
} from "@/data/products";
import { FactoryHero } from "./factory-hero";
import { BrandPromises, Label, ProductCards, Title } from "./page-parts";
import { Reveal, SiteShell } from "./site-shell";

export function DivisionsPage() {
  return (
    <SiteShell page="products">
      {({ ready }) => (
        <div className="ab pd">
          <FactoryHero ready={ready} label="Our Brand / Products" title={[{ text: "Adhesive Tapes & Stationery", accent: 3 }, { text: "Solutions", accent: true }]} text={<BrandPromises />} />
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

export function DivisionPage({ slug }: { slug: string }) {
  const division = findDivision(slug);
  if (!division) return null;
  const cards = division.products.map((product) => ({ ...product.image, image: product.image.src, title: product.name, text: product.summary, href: productHref(division, product) }));
  return (
    <SiteShell page="products">
      {({ ready }) => (
        <div className="ab pd">
          <FactoryHero ready={ready} label={division.hero.label} title={[{ text: division.hero.title }, { text: division.hero.accent, accent: true }]} text={division.hero.text} />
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
        </div>
      )}
    </SiteShell>
  );
}
