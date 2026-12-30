import type { Metadata } from "next";
import { DivisionsPage } from "@/components/products-page";

const description = "Explore the Kansuee Hardware and Stationery Divisions: industrial adhesive tapes and everyday stationery for businesses and institutions.";

export const metadata: Metadata = {
  title: "Products | Kansuee Industries",
  description,
  alternates: { canonical: "/products" },
  openGraph: { title: "Products | Kansuee Industries", description, type: "website" },
};

export default function Page() {
  return <DivisionsPage />;
}
