"use client";

import Image from "next/image";
import { Building2, Clock3, ExternalLink, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { ContactForm } from "./contact-form";
import { FactoryHero } from "./factory-hero";
import { Title } from "./page-parts";
import { easeOut, Reveal, SiteShell, useReducedMotion } from "./site-shell";

// The office address published on kansuee.co.in.
const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent("Kansuee Industries Pvt. Ltd., 501/4, Near Blue Star, Tajpur, Sarkhej-Bavla Highway, Changodar, Ahmedabad 382213, Gujarat, India")}`;

const details: { icon: LucideIcon; title: string; content: ReactNode; link?: boolean }[] = [
  { icon: MapPin, title: "Registered Office", content: <>Kansuee<br />Industries Pvt. Ltd.<br />Ahmedabad, Gujarat,<br />India</> },
  { icon: Phone, title: "Call Us", link: true, content: <a href="tel:+919227740042">+91-9227740042</a> },
  { icon: Mail, title: "Email Us", link: true, content: <a href="mailto:info@kansuee.co.in">info@kansuee.co.in</a> },
  { icon: Clock3, title: "Business Hours", content: <>Monday – Saturday<br />9:30 AM – 6:00 PM (IST)</> },
];

function OfficeMap() {
  const reduce = useReducedMotion();
  const drop = (delay: number, y: number) => ({
    variants: { hidden: { opacity: 0, y }, shown: { opacity: 1, y: 0 } },
    transition: reduce ? { duration: 0 } : { duration: 0.6, ease: easeOut, delay },
  });
  return (
    <motion.a href={directions} target="_blank" rel="noopener noreferrer" className="ct-map" aria-label="Open Kansuee Industries Pvt. Ltd. in Google Maps" initial="hidden" animate={reduce ? "shown" : undefined} whileInView="shown" viewport={{ once: true, amount: 0.4 }}>
      <Image src="/images/contact/office-map.webp" alt="" fill sizes="(max-width:639px) 100vw, (max-width:1199px) 50vw, 23vw" />
      <motion.svg viewBox="0 0 21 30" className="ct-pin" aria-hidden="true" {...drop(0.45, -22)}>
        <path fillRule="evenodd" d="M10.5 0A10.5 10.5 0 0 0 0 10.5C0 18.4 10.5 30 10.5 30S21 18.4 21 10.5A10.5 10.5 0 0 0 10.5 0Zm0 14.3a3.8 3.8 0 1 1 0-7.6 3.8 3.8 0 0 1 0 7.6Z" fill="currentColor" />
      </motion.svg>
      <motion.span className="ct-map-label" {...drop(0.6, 10)}>Kansuee Industries Pvt. Ltd.</motion.span>
    </motion.a>
  );
}

export function ContactPage() {
  return (
    <SiteShell page="contact">
      {({ ready }) => (
        <div className="ab ct">
          <FactoryHero
            ready={ready}
            className="ct-hero"
            label="Contact Us"
            title={[{ text: "Get In Touch", accent: 2 }]}
            text="We’re here to assist you. Reach out to us for product inquiries, quotations, distributorship or any other information."
            enquiryHref="#enquiry"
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
            <div className="ct-side">
              <Reveal delay={0.2}><OfficeMap /></Reveal>
              <Reveal delay={0.28} className="ct-card ct-visit">
                <span className="ct-icon"><Building2 aria-hidden="true" /></span>
                <div>
                  <h2>Visit Us</h2>
                  <p>Plan a visit to our facility to explore our manufacturing capabilities and products.</p>
                  <a href={directions} target="_blank" rel="noopener noreferrer">Get Directions <ExternalLink aria-hidden="true" /></a>
                </div>
              </Reveal>
            </div>
          </section>
        </div>
      )}
    </SiteShell>
  );
}
