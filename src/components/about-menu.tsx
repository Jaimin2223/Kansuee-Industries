"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { aboutHref, aboutPages } from "@/data/about-pages";
import { MenuBranch, NavMenu, useMenuTransition } from "./nav-menu";

function AboutPanel() {
  const pathname = usePathname();
  const transition = useMenuTransition();
  return (
    <ul className="site-menu-panel site-menu-about">
      {aboutPages.map(({ slug, title }, i) => (
        <motion.li key={slug} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ ...transition, delay: transition.duration && 0.04 + i * 0.035 }}>
          <Link href={aboutHref(slug)} data-menu-link aria-current={pathname === aboutHref(slug) ? "page" : undefined}>
            {title}
            <ArrowRight size={15} strokeWidth={2.25} aria-hidden="true" />
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}

/** Header menu: every About Us page, under the About Us link. */
export function AboutMenu({ children }: { children: (menu: { open: boolean; id: string }) => ReactNode }) {
  return <NavMenu panel={<AboutPanel />}>{children}</NavMenu>;
}

/** The same list for phones and tablets. */
export function MobileAboutMenu({ onNavigate, children }: { onNavigate: () => void; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <MenuBranch label="About Us pages" head={children} className="site-tree">
      <ul className="site-tree-divisions site-tree-division">
        {aboutPages.map(({ slug, title }) => (
          <li key={slug}><Link href={aboutHref(slug)} onClick={onNavigate} aria-current={pathname === aboutHref(slug) ? "page" : undefined}>{title}</Link></li>
        ))}
      </ul>
    </MenuBranch>
  );
}
