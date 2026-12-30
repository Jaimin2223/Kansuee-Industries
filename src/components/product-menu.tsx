"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { divisionHref, productDivisions, productHref } from "@/data/products";
import { MenuBranch, mouse, NavMenu, useBranches, useMenuTransition } from "./nav-menu";

function DivisionPanel() {
  const pathname = usePathname();
  const transition = useMenuTransition();
  const { branch, setBranch, point } = useBranches();
  return (
    <ul className="site-menu-panel">
      {productDivisions.map((item) => {
        const href = divisionHref(item);
        const expanded = branch === item.slug;
        return (
          <li key={item.slug} onPointerEnter={(event) => { if (mouse(event)) point(item.slug); }} onFocus={() => setBranch(item.slug)}>
            <Link href={href} data-menu-link data-branch={item.slug} aria-expanded={expanded} aria-current={pathname.startsWith(href) ? "true" : undefined}>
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
  );
}

/** Header menu: the divisions open under the Products link, and each division's products open beside it. */
export function ProductMenu({ children }: { children: (menu: { open: boolean; id: string }) => ReactNode }) {
  return <NavMenu panel={<DivisionPanel />}>{children}</NavMenu>;
}

/** The same menu for phones and tablets, where each level opens downwards. */
export function MobileProductMenu({ onNavigate, children }: { onNavigate: () => void; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <MenuBranch label="product divisions" head={children} className="site-tree">
      <div className="site-tree-divisions">
        {productDivisions.map((division) => {
          const href = divisionHref(division);
          return (
            <MenuBranch
              key={division.slug}
              label={`${division.name} products`}
              className="site-tree-division"
              head={<Link href={href} onClick={onNavigate} aria-current={pathname === href ? "page" : undefined}>{division.name.replace(" Division", "")}</Link>}
            >
              <ul>
                {division.products.map((product) => {
                  const productLink = productHref(division, product);
                  return <li key={product.slug}><Link href={productLink} onClick={onNavigate} aria-current={pathname === productLink ? "page" : undefined}>{product.name}</Link></li>;
                })}
              </ul>
            </MenuBranch>
          );
        })}
      </div>
    </MenuBranch>
  );
}
