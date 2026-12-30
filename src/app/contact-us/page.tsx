import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ContactPage } from "@/components/contact-page";
import "../about-us/about-us.css"; // Shared inner-page styles.
import "./contact-us.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const description = "Contact Kansuee Industries in Ahmedabad for product inquiries, quotations and distributorship. Call, email or send us a message.";

export const metadata: Metadata = {
  title: "Contact Us | Kansuee Industries",
  description,
  alternates: { canonical: "/contact-us" },
  openGraph: { title: "Contact Us | Kansuee Industries", description, type: "website" },
};

export default function Page() {
  return (
    <div className={poppins.variable}>
      <ContactPage />
    </div>
  );
}
