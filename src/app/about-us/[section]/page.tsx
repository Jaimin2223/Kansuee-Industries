import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutPage } from "@/components/about-page";
import { aboutHref, aboutPages, findAboutPage } from "@/data/about-pages";

type Props = { params: Promise<{ section: string }> };

export const dynamicParams = false; // Unknown sections are a 404.
export const generateStaticParams = () => aboutPages.map(({ slug }) => ({ section: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = findAboutPage((await params).section);
  if (!page) return {};
  const title = `${page.title} | Kansuee Industries`;
  const { description } = page;
  return { title, description, alternates: { canonical: aboutHref(page.slug) }, openGraph: { title, description, type: "website" } };
}

export default async function Page({ params }: Props) {
  const page = findAboutPage((await params).section);
  if (!page) notFound();
  return <AboutPage slug={page.slug} />;
}
