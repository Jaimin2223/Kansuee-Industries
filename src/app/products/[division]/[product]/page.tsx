import type { Metadata } from "next";
import { ProductDetailsPage } from "@/components/product-details-page";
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

export default async function Page({ params }: Props) {
  const { division, product } = await params;
  return <ProductDetailsPage divisionSlug={division} slug={product} />;
}
