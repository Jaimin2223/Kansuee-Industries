import type { Division } from "@/components/division-tabs";
import type { PieceEffect } from "@/components/product-pieces";
import type { RollModel } from "@/components/product-roll-preview";
import type { TapeModel } from "@/components/product-tape-preview";

/*
 * Static content for every product page, until an API supplies it. All products
 * share one page layout, so each needs every required field below.
 *
 * SAMPLE CONTENT: only the BOPP tape details come from Kansuee. The text and
 * specifications of the other products are general drafts, marked "Sample"
 * below. Check them before the site goes live.
 */
export type FeatureIcon = "adhesion" | "strength" | "smooth" | "durable" | "light" | "colour" | "size";

export type Product = {
  slug: string;
  name: string;
  /** Short text on the listing card. */
  summary: string;
  image: { src: string; width: number; height: number; className: string; tapeModel?: TapeModel; rollModel?: RollModel; pieces?: PieceEffect };
  /** Page heading and breadcrumb, when they differ from the name. */
  title?: string;
  crumb?: string;
  intro: string;
  /** Square photos. The first one opens. thumb is an optional smaller view for the strip. */
  gallery: { src: string; alt: string; thumb?: string }[];
  specifications: { parameter: string; details: string }[];
  features: { icon: FeatureIcon; label: string }[];
  benefits: string[];
  applications: { label: string; image: string }[];
  description: { text: string; image: string; alt: string };
};

export type ProductDivision = {
  slug: Division;
  name: string;
  hero: { label: string; title: string; accent: string; text: string };
  listing: { accent: string; text: string };
  products: Product[];
};

const photos = "/images/products";

// A product's own four photos, saved as <slug>-1 to -4.
const gallery = (slug: string, ...alts: [string, string, string, string]) =>
  alts.map((alt, i) => ({ src: `${photos}/${slug}-${i + 1}.webp`, alt }));

const customSizes = [
  { parameter: "Width", details: "Customizable to your requirement" },
  { parameter: "Length", details: "Customizable to your requirement" },
  { parameter: "Thickness", details: "Customizable to your requirement" },
];

const industrialUses = [
  { label: "Manufacturing", image: `${photos}/manufacturing.webp` },
  { label: "Warehousing", image: `${photos}/warehousing.webp` },
  { label: "Shipping & Logistics", image: `${photos}/shipping-logistics.webp` },
];

const stationeryUses = [
  { label: "Offices", image: `${photos}/offices.webp` },
  { label: "Schools & Institutions", image: `${photos}/classrooms.webp` },
  { label: "Bulk Supply", image: `${photos}/warehousing.webp` },
];

export const factoryPhoto = `${photos}/factory.webp`;

const surfaceTape = { src: "/images/product-third-new.png", width: 372, height: 241, className: "ab-tape-surface", tapeModel: "blue" } as const;

export const productDivisions: ProductDivision[] = [
  {
    slug: "hardware",
    name: "Hardware Division",
    hero: {
      label: "Our Hardware Division",
      title: "Industrial Adhesive Tapes for",
      accent: "Every Application",
      text: "High-performance adhesive tape solutions engineered for reliable bonding, packaging, surface protection and industrial applications.",
    },
    listing: {
      accent: "Hardware Products",
      text: "Discover our extensive range of high-quality adhesive tapes, designed to deliver strength, durability and dependable performance across industries.",
    },
    products: [
      {
        slug: "bopp-self-adhesive-tapes",
        name: "BOPP Self-Adhesive Tapes",
        summary: "Strong and reliable packaging and sealing solutions",
        image: { src: "/images/about-page/bopp-tape.webp", width: 588, height: 395, className: "ab-tape-bopp", tapeModel: "packing" },
        title: "BOPP Self-Adhesive Packaging Tape",
        crumb: "BOPP Self-Adhesive Tape",
        intro: "Engineered from biaxially oriented polypropylene film with high-tack acrylic or hot-melt adhesive, Kansuee BOPP Packaging Tape delivers dependable carton sealing, clean unwinding, and reliable strength for industrial and commercial dispatch.",
        gallery: [
          { src: `${photos}/bopp-main.webp`, alt: "Transparent, brown and yellow BOPP tape rolls" },
          { src: `${photos}/bopp-clear.webp`, alt: "Transparent BOPP tape roll", thumb: `${photos}/bopp-thumb-clear.webp` },
          { src: `${photos}/bopp-brown.webp`, alt: "Brown BOPP tape roll", thumb: `${photos}/bopp-thumb-brown.webp` },
          { src: `${photos}/bopp-yellow.webp`, alt: "Yellow BOPP tape roll", thumb: `${photos}/bopp-thumb-yellow.webp` },
        ],
        specifications: [
          { parameter: "Material", details: "Biaxially Oriented Polypropylene (BOPP)" },
          { parameter: "Adhesive Type", details: "Acrylic / Hot Melt" },
          { parameter: "Colour", details: "Transparent, Brown, Yellow (Custom colours available)" },
          { parameter: "Width", details: "12 mm – 72 mm (Customizable)" },
          { parameter: "Length", details: "40 m – 1000 m (Customizable)" },
          { parameter: "Thickness", details: "38 – 50 Micron (Customizable)" },
        ],
        features: [
          { icon: "adhesion", label: "Strong Adhesion" },
          { icon: "strength", label: "High Tensile Strength" },
          { icon: "smooth", label: "Smooth Application" },
          { icon: "durable", label: "Durable Quality" },
        ],
        benefits: ["Secure carton sealing.", "Protects products during transportation.", "Easy to apply.", "Reliable packaging performance."],
        applications: [
          { label: "Carton Sealing", image: `${photos}/carton-sealing.webp` },
          { label: "Warehousing", image: `${photos}/warehousing.webp` },
          { label: "Shipping & Logistics", image: `${photos}/shipping-logistics.webp` },
        ],
        description: {
          text: "BOPP Self-Adhesive Packaging Tape is manufactured from high-clarity biaxially oriented polypropylene film coated with a consistent, pressure-sensitive acrylic or hot-melt adhesive. Designed to resist tearing, splitting, and moisture exposure, it maintains firm holding power across manual dispensers and automated carton-sealing lines in manufacturing plants, warehouses, and distribution centres.",
          image: `${photos}/bopp-roll.webp`,
          alt: "Single roll of transparent BOPP tape",
        },
      },
      {
        slug: "masking-tapes",
        name: "Masking Tapes",
        summary: "Clean application and easy removal for multiple uses.",
        image: { src: "/images/product-masking-new.png", width: 1184, height: 1392, className: "ab-tape-masking", tapeModel: "masking" },
        // Sample: check before launch.
        intro: "Kansuee Masking Tapes give clean edges and temporary holding for painting, finishing and general industrial work. They go on smoothly and come away easily once the job is done.",
        gallery: gallery("masking-tapes", "Two rolls of masking tape", "Close view of a masking tape roll", "Masking tape roll beside other tapes", "Masking tape with a stack of coloured tapes"),
        specifications: [
          { parameter: "Material", details: "Crepe paper" },
          { parameter: "Adhesive Type", details: "Pressure-sensitive adhesive" },
          { parameter: "Colour", details: "Natural cream" },
          ...customSizes,
        ],
        features: [
          { icon: "adhesion", label: "Reliable Holding" },
          { icon: "smooth", label: "Smooth Application" },
          { icon: "light", label: "Easy Removal" },
          { icon: "durable", label: "Consistent Quality" },
        ],
        benefits: ["Clean, sharp edges.", "Easy to apply and remove.", "Suitable for temporary holding.", "Useful across many jobs."],
        applications: industrialUses,
        description: {
          text: "Kansuee Masking Tape is a versatile paper tape for painting, finishing, labelling and temporary holding. It tears by hand, follows the surface it is applied to, and is made to come away cleanly. Our team can discuss the right width and length with you.",
          image: `${photos}/masking-tapes-description.webp`,
          alt: "Two rolls of masking tape",
        },
      },
      {
        slug: "surface-protection-tapes",
        name: "Surface Protection Tapes",
        summary: "Protects surfaces from scratches, dust and damage.",
        image: surfaceTape,
        // Sample: check before launch.
        intro: "Kansuee Surface Protection Tapes shield finished surfaces from scratches, dust and damage while they are handled, stored and moved.",
        gallery: gallery("surface-protection-tapes", "Two rolls of blue surface protection tape", "Close view of the smaller roll", "Close view of the larger roll", "Surface protection tape rolls on a green background"),
        specifications: [
          { parameter: "Material", details: "Protective plastic film" },
          { parameter: "Adhesive Type", details: "Pressure-sensitive adhesive" },
          { parameter: "Colour", details: "Blue" },
          ...customSizes,
        ],
        features: [
          { icon: "durable", label: "Surface Protection" },
          { icon: "adhesion", label: "Secure Hold" },
          { icon: "smooth", label: "Smooth Application" },
          { icon: "light", label: "Easy Removal" },
        ],
        benefits: ["Protects against scratches.", "Keeps dust away from finished surfaces.", "Helps prevent damage in transit.", "Easy to apply."],
        applications: industrialUses,
        description: {
          text: "Kansuee Surface Protection Tape is a film tape that covers finished surfaces during production, storage and transport. It helps keep scratches, dust and handling marks away until the product is ready to use. Our team can discuss the right width and length with you.",
          image: `${photos}/surface-protection-tapes-description.webp`,
          alt: "Two rolls of blue surface protection tape",
        },
      },
      {
        slug: "double-sided-tapes",
        name: "Double-Sided Tapes",
        summary: "Reliable bonding for industrial and commercial applications",
        image: { src: `${photos}/double-sided-tape.webp`, width: 245, height: 248, className: "pd-double", rollModel: "double-sided" },
        // Sample: check before launch.
        intro: "Kansuee Double-Sided Tapes bond two surfaces together with adhesive on both faces, for neat and reliable joining in industrial and commercial applications.",
        gallery: gallery("double-sided-tapes", "Roll of double-sided tape with its liner lifted", "Close view of the tape and liner", "Double-sided tape roll beside other tapes", "Double-sided tape roll on a green background"),
        specifications: [
          { parameter: "Material", details: "Double-coated tape with release liner" },
          { parameter: "Adhesive Type", details: "Pressure-sensitive adhesive on both sides" },
          { parameter: "Colour", details: "White tape, yellow liner" },
          ...customSizes,
        ],
        features: [
          { icon: "adhesion", label: "Two-Sided Bonding" },
          { icon: "strength", label: "Dependable Hold" },
          { icon: "smooth", label: "Neat Finish" },
          { icon: "durable", label: "Consistent Quality" },
        ],
        benefits: ["Joins two surfaces neatly.", "No visible tape on the finished side.", "Easy to position and apply.", "Suitable for many materials."],
        applications: industrialUses,
        description: {
          text: "Kansuee Double-Sided Tape carries adhesive on both faces, protected by a release liner until it is needed. It is used for mounting, joining and assembly work where a clean finish matters. Our team can discuss the right width and length with you.",
          image: `${photos}/double-sided-tapes-description.webp`,
          alt: "Roll of double-sided tape with its liner lifted",
        },
      },
      {
        slug: "other-adhesive-tape-products",
        name: "Other Adhesive Tape Products",
        summary: "Versatile tape solutions for diverse requirements.",
        image: { ...surfaceTape, className: `${surfaceTape.className} pd-other-tape` },
        // Sample: check before launch.
        intro: "Beyond our main tape ranges, Kansuee supplies versatile tapes for diverse requirements, including aluminium foil and electrical tapes.",
        gallery: gallery("other-adhesive-tape-products", "Group of different adhesive tape rolls", "Packaging and masking tape rolls", "Aluminium foil and coloured electrical tapes", "Rows of adhesive tape rolls on a table"),
        specifications: [
          { parameter: "Material", details: "Varies by tape type" },
          { parameter: "Adhesive Type", details: "Varies by tape type" },
          { parameter: "Colour", details: "Clear, brown, white, silver and colours" },
          ...customSizes,
        ],
        features: [
          { icon: "strength", label: "Wide Range" },
          { icon: "adhesion", label: "Reliable Adhesion" },
          { icon: "colour", label: "Choice of Colours" },
          { icon: "durable", label: "Consistent Quality" },
        ],
        benefits: ["One supplier for many tapes.", "Options for different surfaces.", "Suitable for industrial and everyday use.", "Help choosing the right tape."],
        applications: industrialUses,
        description: {
          text: "This range brings together Kansuee tapes for more specific needs, from aluminium foil tape to coloured electrical tape. Tell us about the surface, the job and the quantity, and our team will help you choose a suitable tape.",
          image: `${photos}/other-adhesive-tape-products-description.webp`,
          alt: "Group of different adhesive tape rolls",
        },
      },
    ],
  },
  {
    slug: "stationery",
    name: "Stationery Division",
    hero: {
      label: "Our Stationery Division",
      title: "Everyday Stationery Essentials",
      accent: "for Every Need",
      text: "A versatile range of quality stationery products designed for offices, schools, institutions and everyday use.",
    },
    listing: {
      accent: "Stationery Products",
      text: "Discover our range of everyday stationery essentials, designed for offices, schools, institutions and everyday use.",
    },
    products: [
      {
        slug: "keypads",
        name: "Keypads",
        summary: "Everyday keypads for offices, schools and institutions.",
        image: { src: `${photos}/keypad.webp`, width: 346, height: 247, className: "pd-keypad", pieces: "keys" },
        // Sample: check before launch.
        intro: "Kansuee Keypads are everyday keypads for offices, schools and institutions, with a clear layout and easy-to-read keys.",
        gallery: gallery("keypads", "White keypad", "Close view of the left side of the keypad", "Close view of the right side of the keypad", "White keypad on a green background"),
        specifications: [
          { parameter: "Product Type", details: "Keypad" },
          { parameter: "Colour", details: "White" },
          { parameter: "Layout", details: "Letters, numbers and function keys" },
          { parameter: "Size", details: "Available on request" },
          { parameter: "Packing", details: "Available on request" },
          { parameter: "Bulk Orders", details: "Welcome" },
        ],
        features: [
          { icon: "smooth", label: "Clear Layout" },
          { icon: "light", label: "Lightweight" },
          { icon: "size", label: "Compact Size" },
          { icon: "durable", label: "Everyday Use" },
        ],
        benefits: ["Easy to read.", "Suitable for everyday work.", "Easy to handle and store.", "Available for bulk orders."],
        applications: stationeryUses,
        description: {
          text: "Kansuee Keypads are part of our everyday stationery range for offices, schools and institutions. The keys are clearly marked, with letters, numbers and common functions in a familiar layout. Contact our team for sizes, packing and bulk orders.",
          image: `${photos}/keypads-description.webp`,
          alt: "White keypad",
        },
      },
      {
        slug: "notebook-covers",
        name: "Notebook Covers",
        summary: "Cover rolls for notebooks and everyday books.",
        image: { src: `${photos}/notebook-covers.webp`, width: 296, height: 242, className: "pd-covers", rollModel: "cover" },
        // Sample: check before launch.
        intro: "Kansuee Notebook Covers come as rolls that wrap notebooks and everyday books, helping them stay neat through regular use.",
        gallery: gallery("notebook-covers", "Five orange notebook cover rolls", "Close view of the cover rolls", "Close view of the roll ends", "Notebook cover rolls on a green background"),
        specifications: [
          { parameter: "Product Type", details: "Notebook cover roll" },
          { parameter: "Colour", details: "Orange" },
          { parameter: "Use", details: "Notebooks and everyday books" },
          { parameter: "Size", details: "Available on request" },
          { parameter: "Packing", details: "Available on request" },
          { parameter: "Bulk Orders", details: "Welcome" },
        ],
        features: [
          { icon: "durable", label: "Protects Covers" },
          { icon: "smooth", label: "Easy to Wrap" },
          { icon: "colour", label: "Bright Colour" },
          { icon: "size", label: "Cut to Size" },
        ],
        benefits: ["Helps keep notebooks clean.", "Easy to cut and wrap.", "Gives books a uniform look.", "Available for bulk orders."],
        applications: stationeryUses,
        description: {
          text: "Kansuee Notebook Covers are supplied in rolls, so they can be cut to suit different notebooks and books. They help protect covers from everyday handling in schools, offices and institutions. Contact our team for sizes, colours and bulk orders.",
          image: `${photos}/notebook-covers-description.webp`,
          alt: "Five orange notebook cover rolls",
        },
      },
      {
        slug: "rubber-bands",
        name: "Rubber Bands",
        summary: "Everyday rubber bands for bundling and sorting.",
        image: { src: `${photos}/rubber-bands.webp`, width: 331, height: 259, className: "pd-bands", pieces: "bands" },
        // Sample: check before launch.
        intro: "Kansuee Rubber Bands are a simple, everyday way to bundle, sort and hold items together in offices, schools and institutions.",
        gallery: gallery("rubber-bands", "Pack of coloured rubber bands", "Close view of the rubber band pack", "Rubber bands in a glass jar", "Pack of rubber bands on a green background"),
        specifications: [
          { parameter: "Product Type", details: "Rubber bands" },
          { parameter: "Colour", details: "Assorted: red, yellow and green" },
          { parameter: "Diameter", details: "3 inch (pack shown)" },
          { parameter: "Net Weight", details: "50 grams (pack shown)" },
          { parameter: "Other Packs", details: "Available on request" },
          { parameter: "Bulk Orders", details: "Welcome" },
        ],
        features: [
          { icon: "strength", label: "Good Stretch" },
          { icon: "adhesion", label: "Secure Hold" },
          { icon: "colour", label: "Assorted Colours" },
          { icon: "durable", label: "Everyday Use" },
        ],
        benefits: ["Keeps items bundled together.", "Easy to sort by colour.", "Quick to use and remove.", "Available for bulk orders."],
        applications: stationeryUses,
        description: {
          text: "Kansuee Rubber Bands suit everyday bundling and sorting, from papers and files to small items. The assorted colours make it easy to group things at a glance. Contact our team for other pack sizes and bulk orders.",
          image: `${photos}/rubber-bands-description.webp`,
          alt: "Pack of coloured rubber bands",
        },
      },
      {
        slug: "other-stationery-products",
        name: "Other Stationery Products",
        summary: "Everyday stationery essentials for offices, schools and institutions.",
        image: { src: "/images/product-notebooks-transparent.png", width: 444, height: 278, className: "ab-tape-stationery", pieces: "set" },
        // Sample: check before launch.
        intro: "Kansuee supplies everyday stationery essentials for offices, schools and institutions, from notebooks and document folders to desk accessories.",
        gallery: gallery("other-stationery-products", "Notebooks, document folders and rubber bands", "Notebooks and notes on a desk", "Notebooks, envelope, sticky notes and tape", "Notebooks, sticky notes and a pen holder on a desk"),
        specifications: [
          { parameter: "Product Type", details: "Assorted stationery" },
          { parameter: "Range", details: "Notebooks, folders, notes and desk accessories" },
          { parameter: "Colour", details: "Varies by product" },
          { parameter: "Size", details: "Varies by product" },
          { parameter: "Packing", details: "Available on request" },
          { parameter: "Bulk Orders", details: "Welcome" },
        ],
        features: [
          { icon: "strength", label: "Wide Range" },
          { icon: "smooth", label: "Everyday Use" },
          { icon: "colour", label: "Choice of Colours" },
          { icon: "durable", label: "Consistent Quality" },
        ],
        benefits: ["Everyday essentials in one place.", "Suitable for desks and classrooms.", "Practical for administrative work.", "Available for bulk orders."],
        applications: stationeryUses,
        description: {
          text: "This range covers practical stationery for desk, classroom and administrative work, including notebooks, document folders, sticky notes and desk accessories. Tell us what your office, school or institution needs, and our team will help with products and quantities.",
          image: `${photos}/other-stationery-products-description.webp`,
          alt: "Notebooks, document folders and rubber bands",
        },
      },
    ],
  },
];

export const divisionHref = (division: ProductDivision) => `/products/${division.slug}`;
export const productHref = (division: ProductDivision, product: Product) => `${divisionHref(division)}/${product.slug}`;
export const findDivision = (slug: string) => productDivisions.find((division) => division.slug === slug);

export function findProduct(divisionSlug: string, productSlug: string) {
  const division = findDivision(divisionSlug);
  const product = division?.products.find(({ slug }) => slug === productSlug);
  return division && product ? { division, product } : undefined;
}

// The number in the site header.
export const whatsappLink = (message: string) => `https://wa.me/919227740042?text=${encodeURIComponent(message)}`;

/** Put the PDF in public/ and set its path here, such as "/kansuee-catalogue.pdf". Until then the button asks for it on WhatsApp. */
export const catalogueFile: string | null = null;
