import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { AboutPage } from "@/components/about-page";
import "./about-us.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "About Us | Kansuee Industries",
  description:
    "Meet the people, divisions and quality processes behind Kansuee Industries, manufacturer of adhesive tapes and stationery products in Ahmedabad, India.",
  alternates: { canonical: "/about-us" },
  openGraph: {
    title: "About Us | Kansuee Industries",
    description: "The people, divisions and quality processes behind Kansuee Industries.",
    type: "website",
  },
};

export default function Page() {
  return (
    <div className={poppins.variable}>
      <AboutPage />
    </div>
  );
}
