import type { ReactNode } from "react";
import { catalogueFile, factoryPhoto, whatsappLink } from "@/data/products";
import { EnquiryButton, PageHero, type TitlePart } from "./page-parts";
import "./factory-hero.css";

function CatalogueButton() {
  const link = catalogueFile
    ? { href: catalogueFile, download: true }
    : { href: whatsappLink("Hello Kansuee, please send me your product catalogue."), target: "_blank", rel: "noopener noreferrer", "aria-label": "Download catalogue, sent to you on WhatsApp" };
  return <a {...link} className="ab-hero-button pd-hero-button">DOWNLOAD CATALOGUE</a>;
}

/** The opening of the product and contact pages. */
export function FactoryHero({ ready, label, title, text, enquiryHref, className = "" }: {
  ready: boolean;
  label: string;
  title: TitlePart[];
  text: ReactNode;
  enquiryHref?: string;
  className?: string;
}) {
  return (
    <PageHero
      ready={ready}
      className={`pd-hero ${className}`}
      image={factoryPhoto}
      alt="Kansuee Industries factory building and gate"
      label={label}
      title={title}
      text={text}
      actions={<><EnquiryButton href={enquiryHref} /><CatalogueButton /></>}
    />
  );
}
