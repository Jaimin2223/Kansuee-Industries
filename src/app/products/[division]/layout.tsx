import type { ReactNode } from "react";
import { DivisionPage } from "@/components/products-page";

type Props = { params: Promise<{ division: string }>; children: ReactNode };

// The listing lives here so it stays put while its products open and close over it.
export default async function DivisionLayout({ params, children }: Props) {
  return (
    <>
      {children}
      <DivisionPage slug={(await params).division} />
    </>
  );
}
