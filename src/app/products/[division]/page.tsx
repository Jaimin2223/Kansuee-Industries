import type { Metadata } from "next";
import { DivisionPage } from "@/components/products-page";
import { divisionHref, findDivision, productDivisions } from "@/data/products";

type Props = { params: Promise<{ division: string }> };

export const dynamicParams = false; // Unknown divisions are a 404.
export const generateStaticParams = () => productDivisions.map(({ slug }) => ({ division: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const division = findDivision((await params).division);
  if (!division) return {};
  const title = `${division.name} | Kansuee Industries`;
  const description = division.hero.text;
  return { title, description, alternates: { canonical: divisionHref(division) }, openGraph: { title, description, type: "website" } };
}

export default async function Page({ params }: Props) {
  return <DivisionPage slug={(await params).division} />;
}
