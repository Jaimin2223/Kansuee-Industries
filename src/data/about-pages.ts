// The About Us pages, in menu order. The header menu, the routes and the breadcrumbs all read this list.
export const aboutPages = [
  {
    slug: "company-overview",
    title: "Company Overview",
    description: "Kansuee Industries is an Indian manufacturer of adhesive tapes and everyday stationery products for domestic and global markets.",
  },
  {
    slug: "company-introduction",
    title: "Company Introduction",
    description: "Meet the people behind Kansuee Industries: technical expertise, collaborative teamwork and a shared culture of accountability.",
  },
  {
    slug: "our-journey",
    title: "Our Journey",
    description: "The milestones that shaped Kansuee Industries, from incorporation to a wider product range and upgraded automation.",
  },
  {
    slug: "certifications-quality-assurance",
    title: "Certifications & Quality Assurance",
    description: "How Kansuee Industries keeps quality consistent, from raw material inspection to final inspection and dispatch.",
  },
  {
    slug: "brands-business-verticals",
    title: "Our Brands & Business Verticals",
    description: "The Hardware and Stationery Divisions of Kansuee Industries, and the products each one offers.",
  },
] as const;

export type AboutPageData = (typeof aboutPages)[number];
export type AboutSlug = AboutPageData["slug"];
export const aboutHref = (slug: AboutSlug) => `/about-us/${slug}`;
export const aboutHome = aboutHref(aboutPages[0].slug);
export const findAboutPage = (slug: string) => aboutPages.find((page) => page.slug === slug);
