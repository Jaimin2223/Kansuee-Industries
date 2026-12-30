import { Poppins } from "next/font/google";
import type { ReactNode } from "react";
import "../about-us/about-us.css"; // Shared inner-page styles: hero, headings and product cards.
import "./products.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export default function ProductsLayout({ children }: { children: ReactNode }) {
  return <div className={poppins.variable}>{children}</div>;
}
