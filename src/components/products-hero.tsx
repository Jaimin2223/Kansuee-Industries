import type { ReactNode } from "react";
import { catalogueFile, heroPhotos, whatsappLink } from "@/data/products";
import type { Division } from "./division-tabs";
import { EnquiryButton, PageHero, type TitlePart } from "./page-parts";
import "./products-hero.css";

function CatalogueButton() {
  const link = catalogueFile
    ? { href: catalogueFile, download: true }
    : { href: whatsappLink("Hello Kansuee, please send me your product catalogue."), target: "_blank", rel: "noopener noreferrer", "aria-label": "Download catalogue, sent to you on WhatsApp" };
  return <a {...link} className="ab-hero-button pd-hero-button">DOWNLOAD CATALOGUE</a>;
}

/** The opening of the product pages. */
export function ProductsHero({ ready, photo, label, title, text }: {
  ready: boolean;
  photo: Division;
  label: string;
  title: TitlePart[];
  text: ReactNode;
}) {
  return (
    <PageHero
      ready={ready}
      className={`pd-hero pd-hero-${photo}`}
      image={heroPhotos[photo].src}
      alt={heroPhotos[photo].alt}
      label={label}
      title={title}
      text={text}
      actions={<><EnquiryButton /><CatalogueButton /></>}
    />
  );
}
