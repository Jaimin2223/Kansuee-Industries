"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { divisionHref, productDivisions, productHref } from "@/data/products";

const ease = [0.22, 1, 0.36, 1] as const;
const CLOSE_DELAY = 160; // Forgives a pointer that briefly slips off the menu.
const SWITCH_DELAY = 200; // Lets it cross the other division on its way to the products.

/** Header menu: the divisions open under the Products link, and each division's products open beside it. */
export function ProductMenu({ reduce, children }: { reduce: boolean; children: (menu: { open: boolean; id: string }) => ReactNode }) {
  const pathname = usePathname();
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const switching = useRef<ReturnType<typeof setTimeout>>(undefined);
  // What was open when a finger came down. Focus moves before the click and would change it.
  const touch = useRef<{ open: boolean; division: string | null } | null>(null);
  const [open, setOpen] = useState(false);
  const [division, setDivision] = useState<string | null>(null);

  function show() {
    clearTimeout(timer.current);
    setOpen(true);
  }
  function hide() {
    clearTimeout(timer.current);
    clearTimeout(switching.current);
    setOpen(false);
    setDivision(null);
  }

  // The products are inside their division's item, so reaching them cancels a pending switch.
  function point(slug: string) {
    clearTimeout(switching.current);
    if (division === null) setDivision(slug);
    else if (division !== slug) switching.current = setTimeout(() => setDivision(slug), SWITCH_DELAY);
  }

  useEffect(() => () => { clearTimeout(timer.current); clearTimeout(switching.current); }, []);
  useEffect(() => {
    if (!open) return;
    const outside = (event: globalThis.PointerEvent) => { if (!ref.current?.contains(event.target as Node)) hide(); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const links = () => [...(ref.current?.querySelectorAll<HTMLElement>("[data-menu-link]") ?? [])];
    if (event.key === "Escape" && open) {
      ref.current?.querySelector<HTMLElement>(".site-nav-link")?.focus();
      hide();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return show();
      const all = links();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const at = all.indexOf(document.activeElement as HTMLElement);
      all[at < 0 ? 0 : (at + step + all.length) % all.length]?.focus();
    }
  }

  const transition = reduce ? { duration: 0 } : { duration: 0.28, ease };
  const mouse = (event: PointerEvent) => event.pointerType === "mouse";
  return (
    <div
      ref={ref}
      className="site-menu"
      data-open={open}
      onPointerEnter={(event) => { if (mouse(event)) show(); }}
      onPointerLeave={(event) => { if (mouse(event)) { clearTimeout(timer.current); timer.current = setTimeout(hide, CLOSE_DELAY); } }}
      onPointerDown={(event) => { touch.current = mouse(event) ? null : { open, division }; }}
      onClickCapture={(event) => {
        // The first tap opens a level. The next one follows its link.
        const link = (event.target as HTMLElement).closest("a");
        const target = link?.dataset.division;
        const before = touch.current;
        touch.current = null;
        const closed = before && (target ? before.division !== target : !before.open);
        if (closed && (target || link?.classList.contains("site-nav-link"))) {
          event.preventDefault();
          event.stopPropagation();
          show();
          if (target) setDivision(target);
        } else if (link) hide();
      }}
      onFocus={(event) => { if ((event.target as HTMLElement).matches(":focus-visible")) show(); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) hide(); }}
      onKeyDown={onKeyDown}
    >
      {children({ open, id })}
      <AnimatePresence>
        {open && (
          <motion.div id={id} className="site-menu-drop" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={transition}>
            <ul className="site-menu-panel">
              {productDivisions.map((item) => {
                const href = divisionHref(item);
                const expanded = division === item.slug;
                return (
                  <li key={item.slug} onPointerEnter={(event) => { if (mouse(event)) point(item.slug); }} onFocus={() => setDivision(item.slug)}>
                    <Link href={href} data-menu-link data-division={item.slug} aria-expanded={expanded} aria-current={pathname.startsWith(href) ? "true" : undefined}>
                      {item.name.replace(" Division", "")}
                      <ChevronRight size={15} strokeWidth={2.25} aria-hidden="true" />
                    </Link>
                    <AnimatePresence>
                      {expanded && (
                        <motion.div className="site-menu-side" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0 } }} transition={transition}>
                          <ul className="site-menu-panel" aria-label={`${item.name} products`}>
                            {item.products.map((product) => {
                              const productLink = productHref(item, product);
                              return <li key={product.slug}><Link href={productLink} data-menu-link aria-current={pathname === productLink ? "page" : undefined}>{product.name}</Link></li>;
                            })}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Branch({ label, head, reduce, className, children }: { label: string; head: ReactNode; reduce: boolean; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <div className="site-tree-row">
        {head}
        <button type="button" aria-label={`${open ? "Hide" : "Show"} ${label}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <ChevronDown size={20} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
      <motion.div id={id} className="overflow-hidden" initial={false} animate={open ? { height: "auto", opacity: 1, visibility: "visible" } : { height: 0, opacity: 0, transitionEnd: { visibility: "hidden" } }} transition={{ duration: reduce ? 0 : 0.35, ease }}>
        {children}
      </motion.div>
    </div>
  );
}

/** The same menu for phones and tablets, where each level opens downwards. */
export function MobileProductMenu({ reduce, onNavigate, children }: { reduce: boolean; onNavigate: () => void; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <Branch label="product divisions" head={children} reduce={reduce} className="site-tree">
      <div className="site-tree-divisions">
        {productDivisions.map((division) => {
          const href = divisionHref(division);
          return (
            <Branch
              key={division.slug}
              label={`${division.name} products`}
              reduce={reduce}
              className="site-tree-division"
              head={<Link href={href} onClick={onNavigate} aria-current={pathname === href ? "page" : undefined}>{division.name.replace(" Division", "")}</Link>}
            >
              <ul>
                {division.products.map((product) => {
                  const productLink = productHref(division, product);
                  return <li key={product.slug}><Link href={productLink} onClick={onNavigate} aria-current={pathname === productLink ? "page" : undefined}>{product.name}</Link></li>;
                })}
              </ul>
            </Branch>
          );
        })}
      </div>
    </Branch>
  );
}
