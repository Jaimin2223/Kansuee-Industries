"use client";

import Link from "next/link";
import { Clock3, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ContactForm } from "./contact-form";
import { PageHero, Title } from "./page-parts";
import { Reveal, SiteShell } from "./site-shell";

// The company's own listing on Google Maps. This embed needs no key.
const officeMap = `https://www.google.com/maps?q=${encodeURIComponent("Kansuee Industries Pvt. Ltd., Changodar, Ahmedabad")}&z=15&hl=en&gl=IN&output=embed`;

const details: { icon: LucideIcon; title: string; content: ReactNode; link?: boolean }[] = [
  { icon: MapPin, title: "Registered Office", content: <>Kansuee<br />Industries Pvt. Ltd.<br />Ahmedabad, Gujarat,<br />India</> },
  { icon: Phone, title: "Call Us", link: true, content: <a href="tel:+919227740042">+91-9227740042</a> },
  { icon: Mail, title: "Email Us", link: true, content: <a href="mailto:info@kansuee.co.in">info@kansuee.co.in</a> },
  { icon: Clock3, title: "Business Hours", content: <>Monday – Saturday<br />9:30 AM – 6:00 PM (IST)</> },
];

export function ContactPage() {
  return (
    <SiteShell page="contact">
      {({ ready }) => (
        <div className="ab ct">
          <PageHero
            ready={ready}
            className="ct-hero"
            image="/images/contact/hero.webp"
            alt="Headset and wooden blocks with phone, email and location signs on a desk"
            label="Contact Us"
            title={[{ text: "Your Requirements, Our Solutions", accent: 2 }]}
            text="We’re here to assist you. Reach out to us for product inquiries, quotations, distributorship or any other information."
            actions={<Link href="/products" className="ab-hero-button">EXPLORE PRODUCT</Link>}
          />
          <section className="ct-grid">
            <Reveal className="ct-card ct-details">
              <ul>
                {details.map(({ icon: Icon, title, content, link }) => (
                  <li key={title}>
                    <span className="ct-icon"><Icon aria-hidden="true" /></span>
                    <div data-link={link}><h2>{title}</h2><p>{content}</p></div>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1} className="ct-message">
              <div id="enquiry">
                <Title className="ct-title" parts={[{ text: "Send Us a Message" }]} />
                <p>Fill out the form below and our team will get back to you soon.</p>
              </div>
              <ContactForm />
            </Reveal>
            <Reveal delay={0.1} className="ct-map">
              <iframe src={officeMap} title="Kansuee Industries Pvt. Ltd. on Google Maps" loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
            </Reveal>
          </section>
        </div>
      )}
    </SiteShell>
  );
}
