import { Poppins } from "next/font/google";
import type { ReactNode } from "react";
import "./about-us.css";
import "./about-pages.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export default function AboutLayout({ children }: { children: ReactNode }) {
  return <div className={poppins.variable}>{children}</div>;
}
