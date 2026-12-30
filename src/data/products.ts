import type { Division } from "@/components/division-tabs";
import type { PieceEffect } from "@/components/product-pieces";
import type { RollModel } from "@/components/product-roll-preview";
import type { TapeModel } from "@/components/product-tape-preview";

/*
 * Static content for the product listings and the details that open over them,
 * until an API supplies it. Every product needs every required field below.
 *
 * SAMPLE CONTENT: only the BOPP tape details come from Kansuee. The text and
 * specifications of the other products are general drafts, marked "Sample"
 * below. Check them before the site goes live.
 */
export type ProductOptions = {
  /** photo is the gallery picture that shows this colour, counted from 0. The first colour starts selected. */
  colours: { name: string; swatch: string; photo?: number }[];
  /** One row of sizes each. selected is the one that starts selected. */
  sizes: { label: string; values: string[]; selected: string }[];
};

export type Product = {
  slug: string;
  name: string;
  /** Short text on the listing card. */
  summary: string;
  image: { src: string; width: number; height: number; className: string; tapeModel?: TapeModel; rollModel?: RollModel; pieces?: PieceEffect };
  /** Heading in the details, when it differs from the name. */
  title?: string;
  /** The "Available Colours" and "Available Sizes" box. Leave out until they are confirmed. */
  options?: ProductOptions;
  intro: string;
  /** Square photos. The first one opens. thumb is an optional smaller view for the strip. */
  gallery: { src: string; alt: string; thumb?: string }[];
  specifications: { parameter: string; details: string }[];
  features: string[];
  benefits: string[];
  applications: { label: string; image: string }[];
  description: string;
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

/** Hero photos: the tapes open the products page and the hardware division. */
export const heroPhotos: Record<Division, { src: string; alt: string }> = {
  hardware: { src: `${photos}/hero-tapes.webp`, alt: "Clear, brown and yellow adhesive tape rolls with folders, notebooks and pens on a desk" },
  stationery: { src: `${photos}/hero-stationery.webp`, alt: "Keypad, folders, notebooks, glue sticks, rubber bands and clear tape on a desk" },
};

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
        options: {
          colours: [
            { name: "Transparent", swatch: "linear-gradient(135deg, #ffffff, #eef1ef)", photo: 1 },
            { name: "Brown", swatch: "#a67b5b", photo: 2 },
            { name: "Yellow", swatch: "#ffd500", photo: 3 },
            { name: "Red", swatch: "#d92d20" },
            { name: "Blue", swatch: "#1d4ed8" },
            { name: "Green", swatch: "#00a651" },
            { name: "Black", swatch: "#181a18" },
            { name: "White", swatch: "#ffffff" },
          ],
          sizes: [
            { label: "Width", values: ["12 mm", "24 mm", "36 mm", "48 mm", "72 mm"], selected: "48 mm" },
            { label: "Length", values: ["50 m", "65 m", "100 m", "650 m (Jumbo)"], selected: "650 m (Jumbo)" },
          ],
        },
        intro: "Premium-quality BOPP adhesive tape manufactured using quality raw materials and specially formulated adhesive to deliver high initial stickiness, strong bonding and reliable carton sealing. Suitable for industrial, commercial and everyday packaging applications.",
        gallery: [
          { src: `${photos}/bopp-main.webp`, alt: "Transparent, brown and yellow BOPP tape rolls" },
          { src: `${photos}/bopp-clear.webp`, alt: "Transparent BOPP tape roll", thumb: `${photos}/bopp-thumb-clear.webp` },
          { src: `${photos}/bopp-brown.webp`, alt: "Brown BOPP tape roll", thumb: `${photos}/bopp-thumb-brown.webp` },
          { src: `${photos}/bopp-yellow.webp`, alt: "Yellow BOPP tape roll", thumb: `${photos}/bopp-thumb-yellow.webp` },
        ],
        specifications: [
          { parameter: "Base Material", details: "BOPP Film" },
          { parameter: "Adhesive Type", details: "Acrylic-based / Hot Melt" },
          { parameter: "Thickness", details: "38–55 Microns" },
          { parameter: "Width", details: "12, 24, 36, 48, 72 mm" },
          { parameter: "Length", details: "50m, 65m, 100m, 650m Jumbo" },
          { parameter: "Colours", details: "Transparent, Brown, Yellow, Red, Blue, Green, Black, White" },
          { parameter: "Printing", details: "Custom Logo Printing Available" },
          { parameter: "Application", details: "Manual & Automatic Dispensers" },
        ],
        features: ["Strong Adhesive Bonding", "High Initial Stickiness", "High Tensile Strength", "Smooth & Easy Unwinding", "Moisture Resistant", "Multiple Sizes & Colours"],
        benefits: ["Secure Carton and Parcel Sealing", "Reliable Bonding for Packaging", "Helps Protect Packages During Storage", "Suitable for Manual and Machine Packing", "Custom Printed Options for Brand Identification"],
        applications: [
          { label: "Carton Box Packing", image: `${photos}/carton-sealing.webp` },
          { label: "Warehousing & Logistics", image: `${photos}/warehousing.webp` },
          { label: "E-commerce Packaging", image: `${photos}/ecommerce-packaging.webp` },
          { label: "Stationery & Crafting", image: `${photos}/stationery-crafting.webp` },
        ],
        description: "Kansuee BOPP Self-Adhesive Packaging Tape is engineered from biaxially oriented polypropylene film coated with a specially formulated acrylic or hot-melt adhesive. It delivers reliable initial tack, consistent tensile strength, and clean unwinding across manual dispensers and automated carton-sealing lines. Available in transparent, brown, coloured, and custom-printed finishes to support industrial logistics, warehousing, e-commerce fulfillment, and everyday commercial packaging.",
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
        features: ["Reliable Holding", "Smooth Application", "Easy Removal", "Consistent Quality"],
        benefits: ["Clean, sharp edges.", "Easy to apply and remove.", "Suitable for temporary holding.", "Useful across many jobs."],
        applications: industrialUses,
        description: "Kansuee Masking Tape is a versatile paper tape for painting, finishing, labelling and temporary holding. It tears by hand, follows the surface it is applied to, and is made to come away cleanly. Our team can discuss the right width and length with you.",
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
        features: ["Surface Protection", "Secure Hold", "Smooth Application", "Easy Removal"],
        benefits: ["Protects against scratches.", "Keeps dust away from finished surfaces.", "Helps prevent damage in transit.", "Easy to apply."],
        applications: industrialUses,
        description: "Kansuee Surface Protection Tape is a film tape that covers finished surfaces during production, storage and transport. It helps keep scratches, dust and handling marks away until the product is ready to use. Our team can discuss the right width and length with you.",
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
        features: ["Two-Sided Bonding", "Dependable Hold", "Neat Finish", "Consistent Quality"],
        benefits: ["Joins two surfaces neatly.", "No visible tape on the finished side.", "Easy to position and apply.", "Suitable for many materials."],
        applications: industrialUses,
        description: "Kansuee Double-Sided Tape carries adhesive on both faces, protected by a release liner until it is needed. It is used for mounting, joining and assembly work where a clean finish matters. Our team can discuss the right width and length with you.",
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
        features: ["Wide Range", "Reliable Adhesion", "Choice of Colours", "Consistent Quality"],
        benefits: ["One supplier for many tapes.", "Options for different surfaces.", "Suitable for industrial and everyday use.", "Help choosing the right tape."],
        applications: industrialUses,
        description: "This range brings together Kansuee tapes for more specific needs, from aluminium foil tape to coloured electrical tape. Tell us about the surface, the job and the quantity, and our team will help you choose a suitable tape.",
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
        features: ["Clear Layout", "Lightweight", "Compact Size", "Everyday Use"],
        benefits: ["Easy to read.", "Suitable for everyday work.", "Easy to handle and store.", "Available for bulk orders."],
        applications: stationeryUses,
        description: "Kansuee Keypads are part of our everyday stationery range for offices, schools and institutions. The keys are clearly marked, with letters, numbers and common functions in a familiar layout. Contact our team for sizes, packing and bulk orders.",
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
        features: ["Protects Covers", "Easy to Wrap", "Bright Colour", "Cut to Size"],
        benefits: ["Helps keep notebooks clean.", "Easy to cut and wrap.", "Gives books a uniform look.", "Available for bulk orders."],
        applications: stationeryUses,
        description: "Kansuee Notebook Covers are supplied in rolls, so they can be cut to suit different notebooks and books. They help protect covers from everyday handling in schools, offices and institutions. Contact our team for sizes, colours and bulk orders.",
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
        features: ["Good Stretch", "Secure Hold", "Assorted Colours", "Everyday Use"],
        benefits: ["Keeps items bundled together.", "Easy to sort by colour.", "Quick to use and remove.", "Available for bulk orders."],
        applications: stationeryUses,
        description: "Kansuee Rubber Bands suit everyday bundling and sorting, from papers and files to small items. The assorted colours make it easy to group things at a glance. Contact our team for other pack sizes and bulk orders.",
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
        features: ["Wide Range", "Everyday Use", "Choice of Colours", "Consistent Quality"],
        benefits: ["Everyday essentials in one place.", "Suitable for desks and classrooms.", "Practical for administrative work.", "Available for bulk orders."],
        applications: stationeryUses,
        description: "This range covers practical stationery for desk, classroom and administrative work, including notebooks, document folders, sticky notes and desk accessories. Tell us what your office, school or institution needs, and our team will help with products and quantities.",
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
