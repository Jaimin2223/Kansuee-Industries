"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, FileText, Layers, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { whatsappLink, type Product, type ProductDivision, type ProductOptions } from "@/data/products";
import { easeOut, useReducedMotion } from "./site-shell";
import "./product-modal.css";

// The parts of the modal arrive one after another, once it has opened.
const rise = { hidden: { opacity: 0, y: 26 }, shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } } };
const slide = { hidden: { opacity: 0, x: -30 }, shown: { opacity: 1, x: 0, transition: { duration: 0.65, ease: easeOut } } };
const pop = { hidden: { opacity: 0, scale: 0.6 }, shown: { opacity: 1, scale: 1, transition: { duration: 0.45, ease: easeOut } } };
const row = { hidden: { opacity: 0, x: 22 }, shown: { opacity: 1, x: 0, transition: { duration: 0.45, ease: easeOut } } };
const together = (staggerChildren: number, delayChildren = 0) => ({ hidden: {}, shown: { transition: { staggerChildren, delayChildren } } });

function WhatsAppMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm5.7 14c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-3.9-1.2-6.3-4.9-6.5-5.2-.2-.3-1.5-1.9-1.5-3.5s.9-2.5 1.2-2.8c.3-.3.7-.4.9-.4h.7c.2 0 .5-.1.8.6l1 2.4c.1.2.1.4 0 .6l-.4.6-.5.5c-.2.2-.3.4-.1.7.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.6 1.6.3.2.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.2 1.1c.3.2.5.2.6.4.1.1.1.7-.1 1.3Z" />
    </svg>
  );
}

function Gallery({ photos, selected, onSelect }: { photos: Product["gallery"]; selected: number; onSelect: (index: number) => void }) {
  const reduce = useReducedMotion();
  const photo = photos[selected];
  return (
    <>
      <motion.div className="pm-photo" variants={slide}>
        <AnimatePresence initial={false}>
          <motion.div key={photo.src} className="absolute inset-0" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={reduce ? { duration: 0 } : { duration: 0.5, ease: easeOut }}>
            <Image src={photo.src} alt={photo.alt} fill loading="eager" sizes="(max-width:1023px) 94vw, 27vw" />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <motion.div className="pm-thumbs" role="group" aria-label="Product photos" variants={together(0.07)}>
        {photos.map(({ src, alt, thumb }, i) => (
          <motion.button key={src} type="button" variants={pop} aria-label={`Show photo: ${alt}`} aria-pressed={selected === i} onClick={() => onSelect(i)}>
            <Image src={thumb ?? src} alt="" fill sizes="110px" />
          </motion.button>
        ))}
      </motion.div>
    </>
  );
}

type Choice = { colour: string; sizes: string[] };

/** The colours and sizes a product comes in. The visitor's choice goes into the WhatsApp message. */
function Options({ options, choice, onColour, onSize }: { options: ProductOptions; choice: Choice; onColour: (name: string) => void; onSize: (row: number, value: string) => void }) {
  return (
    <motion.div className="pm-options" variants={rise}>
      <motion.fieldset variants={together(0.045, 0.15)}>
        <legend>Available Colours</legend>
        <div className="pm-colours">
          {options.colours.map(({ name, swatch }) => (
            <motion.label key={name} variants={pop}>
              <input type="radio" name="product-colour" checked={choice.colour === name} onChange={() => onColour(name)} />
              <span aria-hidden="true" style={{ "--swatch": swatch } as CSSProperties} />
              {name}
            </motion.label>
          ))}
        </div>
      </motion.fieldset>
      <motion.div role="group" aria-labelledby="product-sizes" variants={together(0.035, 0.3)}>
        <p id="product-sizes">Available Sizes</p>
        {options.sizes.map(({ label, values }, i) => (
          <div key={label} role="radiogroup" aria-label={label} className="pm-sizes">
            {values.map((value) => (
              <motion.label key={value} variants={pop}>
                <input type="radio" name={`product-${label}`} checked={choice.sizes[i] === value} onChange={() => onSize(i, value)} />
                <span>{value}</span>
              </motion.label>
            ))}
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
}

/** A block of the right-hand side. It arrives with the group around it. */
function Block({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <motion.section className={`pm-block ${className}`} variants={rise}>
      <h3>{title}</h3>
      {children}
    </motion.section>
  );
}

function Points({ title, items }: { title: string; items: string[] }) {
  return (
    <motion.section className="pm-panel" variants={rise}>
      <h3>{title}</h3>
      <motion.ul variants={together(0.06, 0.15)}>
        {items.map((item) => <motion.li key={item} variants={row}><span><Check aria-hidden="true" /></span>{item}</motion.li>)}
      </motion.ul>
    </motion.section>
  );
}

/** A product's details, open over its listing. The left side stays while the right side scrolls. */
export function ProductModal({ division, product, ready, onClose }: { division: ProductDivision; product: Product; ready: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();
  const title = product.title ?? product.name;
  const { options } = product;
  const [photo, setPhoto] = useState(0);
  const [choice, setChoice] = useState<Choice>({ colour: options?.colours[0].name ?? "", sizes: options?.sizes.map(({ selected }) => selected) ?? [] });
  const chosen = options ? ` (${[choice.colour, ...choice.sizes].join(", ")})` : "";

  function chooseColour(name: string) {
    setChoice({ ...choice, colour: name });
    const shown = options?.colours.find((colour) => colour.name === name)?.photo;
    if (shown !== undefined) setPhoto(shown);
  }
  // Later sections wait for the scroll. Without motion everything is simply there.
  const onScroll = { initial: "hidden", ...(reduce ? { animate: "shown" } : { whileInView: "shown" }), viewport: { once: true, amount: 0.15 } };

  // A modal dialog keeps focus inside and the page behind it out of reach.
  useEffect(() => {
    const dialog = ref.current;
    if (!ready || !dialog) return;
    const opener = document.activeElement;
    const { overflow, paddingRight } = document.body.style;
    document.body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`;
    document.body.style.overflow = "hidden";
    if (!dialog.open) dialog.showModal();
    dialog.querySelector<HTMLElement>(".pm-scroll")?.focus(); // Arrow keys scroll the details straight away.
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, [ready]);

  return (
    <motion.dialog
      ref={ref}
      className="pm"
      aria-labelledby="product-title"
      initial="hidden"
      animate={ready ? "shown" : "hidden"}
      exit="closed"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <motion.div aria-hidden="true" className="pm-backdrop" variants={{ hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0.4 } }, closed: { opacity: 0, transition: { duration: 0.35, delay: 0.05 } } }} />
      <motion.div
        className="pm-card"
        variants={{
          hidden: { opacity: 0, y: 90, scale: 0.92 },
          shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: easeOut } },
          closed: { opacity: 0, y: 60, scale: 0.94, transition: { duration: 0.3, ease: [0.4, 0, 1, 1] } },
        }}
      >
        <motion.button type="button" className="pm-close" aria-label="Close product details" onClick={onClose} variants={{ hidden: { opacity: 0, rotate: -90 }, shown: { opacity: 1, rotate: 0, transition: { duration: 0.5, ease: easeOut, delay: 0.35 } } }}>
          <X aria-hidden="true" />
        </motion.button>
        <div className="pm-scroll" tabIndex={-1}>
          <motion.div className="pm-side" variants={together(0.09, 0.2)}>
            <Gallery photos={product.gallery} selected={photo} onSelect={setPhoto} />
            <motion.div variants={rise}>
              <Link href="/contact-us#enquiry" className="pm-quote"><FileText aria-hidden="true" />Get a Quote or Enquire Now<ArrowRight aria-hidden="true" /></Link>
            </motion.div>
            <motion.div variants={rise}>
              <a href={whatsappLink(`Hello Kansuee, I would like to know more about ${title}${chosen}.`)} target="_blank" rel="noopener noreferrer" className="pm-whatsapp">
                <span><WhatsAppMark /></span>
                <span><small>For Instant Support</small>Chat on WhatsApp</span>
                <ArrowRight aria-hidden="true" />
              </a>
            </motion.div>
          </motion.div>

          <div className="pm-details">
            <motion.div variants={together(0.08, 0.28)}>
              <motion.p className="pm-badge" variants={rise}><Layers aria-hidden="true" />{division.name}</motion.p>
              <motion.h2 id="product-title" variants={rise}>{title}</motion.h2>
              <motion.span aria-hidden="true" className="pm-rule" variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1, transition: { duration: 0.7, ease: easeOut } } }} />
              <motion.p className="pm-intro" variants={rise}>{product.intro}</motion.p>
              {options && (
                <Options
                  options={options}
                  choice={choice}
                  onColour={chooseColour}
                  onSize={(row, value) => setChoice({ ...choice, sizes: choice.sizes.map((size, i) => (i === row ? value : size)) })}
                />
              )}
              <Block title="Technical Specifications">
                <div className="pm-table">
                  <table>
                    <thead><tr><th scope="col">Parameter</th><th scope="col">Details</th></tr></thead>
                    <motion.tbody variants={together(0.05, 0.2)}>
                      {product.specifications.map(({ parameter, details }) => <motion.tr key={parameter} variants={row}><th scope="row">{parameter}</th><td>{details}</td></motion.tr>)}
                    </motion.tbody>
                  </table>
                </div>
              </Block>
            </motion.div>

            <motion.div className="pm-panels" variants={together(0.12)} {...onScroll}>
              <Points title="Key Features" items={product.features} />
              <Points title="Benefits" items={product.benefits} />
            </motion.div>

            <motion.div variants={together(0.1)} {...onScroll}>
              <Block title="Applications">
                <motion.ul className="pm-uses" variants={together(0.09, 0.1)}>
                  {product.applications.map(({ label, image }) => (
                    <motion.li key={label} variants={rise}><div><Image src={image} alt="" fill sizes="(max-width:639px) 46vw, 17vw" /></div><h4>{label}</h4></motion.li>
                  ))}
                </motion.ul>
              </Block>
            </motion.div>

            <motion.div {...onScroll}>
              <Block title="Product Description"><p className="pm-description">{product.description}</p></Block>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </motion.dialog>
  );
}
