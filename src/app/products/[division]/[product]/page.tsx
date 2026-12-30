import type { Metadata } from "next";
import { findProduct, productDivisions, productHref } from "@/data/products";

type Props = { params: Promise<{ division: string; product: string }> };

export const dynamicParams = false; // Unknown products are a 404.
export const generateStaticParams = () =>
  productDivisions.flatMap((division) => division.products.map(({ slug }) => ({ division: division.slug, product: slug })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { division, product: slug } = await params;
  const found = findProduct(division, slug);
  if (!found) return {};
  const { product } = found;
  const title = `${product.title ?? product.name} | Kansuee Industries`;
  const description = product.intro;
  return { title, description, alternates: { canonical: productHref(found.division, product) }, openGraph: { title, description, type: "website" } };
}

// This address opens the product over its division's listing, which is in ../layout.tsx.
// The router scrolls to this empty line, so arriving visitors start at the top.
export default function Page() {
  return <div aria-hidden="true" />;
}
