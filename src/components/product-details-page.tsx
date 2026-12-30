"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, Feather, Layers, Link as LinkIcon, Loader, MessageCircle, Palette, Ruler, ShieldCheck, Target, type LucideIcon } from "lucide-react";
import { Fragment, useState } from "react";
import { divisionHref, factoryPhoto, findProduct, whatsappLink, type FeatureIcon, type Product } from "@/data/products";
import { Title } from "./page-parts";
import { easeOut, Reveal, SiteShell, useReducedMotion } from "./site-shell";

function Breadcrumbs({ trail, current }: { trail: [label: string, href: string][]; current: string }) {
  return (
    <div className="pd-banner">
      <Image src={factoryPhoto} alt="" fill preload sizes="100vw" />
      <nav aria-label="Breadcrumb">
        <ol>
          {trail.map(([label, href]) => (
            <Fragment key={href}>
              <li><Link href={href}>{label}</Link></li>
              <li aria-hidden="true">→</li>
            </Fragment>
          ))}
          <li aria-current="page">{current}</li>
        </ol>
      </nav>
    </div>
  );
}

function ProductImageGallery({ photos }: { photos: Product["gallery"] }) {
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState(0);
  const photo = photos[selected];
  return (
    <div className="pd-gallery">
      <div className="pd-thumbs" role="group" aria-label="Product photos">
        {photos.map(({ src, alt, thumb }, i) => (
          <button key={src} type="button" aria-label={`Show photo: ${alt}`} aria-pressed={selected === i} onClick={() => setSelected(i)}>
            <Image src={thumb ?? src} alt="" fill sizes="104px" />
          </button>
        ))}
      </div>
      <Reveal className="pd-photo">
        <AnimatePresence initial={false}>
          <motion.div key={photo.src} className="absolute inset-0" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={reduce ? { duration: 0 } : { duration: 0.5, ease: easeOut }}>
            <Image src={photo.src} alt={photo.alt} fill preload={selected === 0} sizes="(max-width:1023px) 100vw, 36vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
      </Reveal>
    </div>
  );
}

function TechnicalSpecifications({ rows }: { rows: Product["specifications"] }) {
  return (
    <section className="pd-section">
      <Reveal><h2>Technical Specifications</h2></Reveal>
      <Reveal delay={0.08}>
        <div className="pd-table" role="region" aria-label="Technical specifications" tabIndex={0}>
          <table>
            <thead><tr><th scope="col">Parameter</th><th scope="col">Details</th></tr></thead>
            <tbody>
              {rows.map(({ parameter, details }) => <tr key={parameter}><th scope="row">{parameter}</th><td>{details}</td></tr>)}
            </tbody>
          </table>
        </div>
      </Reveal>
    </section>
  );
}

const featureIcons: Record<FeatureIcon, LucideIcon> = {
  adhesion: LinkIcon,
  strength: Layers,
  smooth: Loader,
  durable: ShieldCheck,
  light: Feather,
  colour: Palette,
  size: Ruler,
};

function KeyFeatures({ features }: { features: Product["features"] }) {
  return (
    <Reveal className="pd-panel">
      <h2>Key Features</h2>
      <ul className="pd-features">
        {features.map(({ icon, label }) => {
          const Icon = featureIcons[icon];
          return <li key={label}><span><Icon aria-hidden="true" /></span>{label}</li>;
        })}
      </ul>
    </Reveal>
  );
}

function ProductBenefits({ benefits }: { benefits: Product["benefits"] }) {
  return (
    <Reveal delay={0.1} className="pd-panel">
      <h2>Benefits</h2>
      <ul className="pd-benefits">
        {benefits.map((benefit) => <li key={benefit}><span><Check aria-hidden="true" /></span>{benefit}</li>)}
      </ul>
    </Reveal>
  );
}

function ProductApplications({ applications }: { applications: Product["applications"] }) {
  return (
    <section className="pd-section pd-applications">
      <Reveal><h2>Applications</h2></Reveal>
      <ul>
        {applications.map(({ label, image }, i) => (
          <li key={label}>
            <Reveal delay={i * 0.1} className="pd-application">
              <div><Image src={image} alt="" fill sizes="(max-width:639px) 100vw, 30vw" /></div>
              <h3>{label}</h3>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ProductDescription({ text, image, alt }: Product["description"]) {
  return (
    <Reveal className="pd-description">
      <div>
        <h2>Product Description</h2>
        <p>{text}</p>
      </div>
      <div className="pd-description-photo"><Image src={image} alt={alt} fill sizes="(max-width:767px) 100vw, 17vw" /></div>
    </Reveal>
  );
}

// One layout for every product. All content comes from data/products.ts.
export function ProductDetailsPage({ divisionSlug, slug }: { divisionSlug: string; slug: string }) {
  const found = findProduct(divisionSlug, slug);
  if (!found) return null;
  const { division, product } = found;
  const title = product.title ?? product.name;
  return (
    <SiteShell page="products">
      {() => (
        <div className="ab pd">
          <Breadcrumbs trail={[["Home", "/"], ["Products", "/products"], [division.name, divisionHref(division)]]} current={product.crumb ?? product.name} />
          <section className="pd-intro">
            <ProductImageGallery photos={product.gallery} />
            <div>
              <Reveal><Link href={divisionHref(division)} className="pd-badge"><Target aria-hidden="true" />{division.name}</Link></Reveal>
              <Title as="h1" className="pd-title" parts={[{ text: title }]} />
              <Reveal delay={0.1}><span aria-hidden="true" className="pd-rule" /></Reveal>
              <Reveal delay={0.15}><p>{product.intro}</p></Reveal>
              <Reveal delay={0.2}>
                <a href={whatsappLink(`Hello Kansuee, I would like a quote for ${title}.`)} target="_blank" rel="noopener noreferrer" className="pd-whatsapp"><MessageCircle aria-hidden="true" />Get a Quote on WhatsApp</a>
              </Reveal>
            </div>
          </section>
          <TechnicalSpecifications rows={product.specifications} />
          <section className="pd-panels">
            <KeyFeatures features={product.features} />
            <ProductBenefits benefits={product.benefits} />
          </section>
          <ProductApplications applications={product.applications} />
          <ProductDescription {...product.description} />
        </div>
      )}
    </SiteShell>
  );
}
