"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { createContext, useContext, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useReducedMotion } from "./site-shell";

const ease = [0.22, 1, 0.36, 1] as const;
const CLOSE_DELAY = 160; // Forgives a pointer that briefly slips off the menu.
const SWITCH_DELAY = 200; // Lets it cross another branch on its way to the open one's links.

export const mouse = (event: PointerEvent) => event.pointerType === "mouse";
export function useMenuTransition() {
  return useReducedMotion() ? { duration: 0 } : { duration: 0.28, ease };
}

/** The open branch of a menu with a second level, matched by data-branch on its link. */
type BranchState = { branch: string | null; setBranch: (branch: string | null) => void; point: (branch: string) => void };
const Branches = createContext<BranchState>({ branch: null, setBranch: () => {}, point: () => {} });
export const useBranches = () => useContext(Branches);

/** Opens a panel under a header link: on hover, on keyboard focus, or with a first tap. */
export function NavMenu({ children, panel }: { children: (menu: { open: boolean; id: string }) => ReactNode; panel: ReactNode }) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const switching = useRef<ReturnType<typeof setTimeout>>(undefined);
  // What was open when a finger came down. Focus moves before the click and would change it.
  const touch = useRef<{ open: boolean; branch: string | null } | null>(null);
  const [open, setOpen] = useState(false);
  const [branch, setBranch] = useState<string | null>(null);

  function show() {
    clearTimeout(timer.current);
    setOpen(true);
  }
  function hide() {
    clearTimeout(timer.current);
    clearTimeout(switching.current);
    setOpen(false);
    setBranch(null);
  }

  // The deeper links are inside their branch's item, so reaching them cancels a pending switch.
  function point(slug: string) {
    clearTimeout(switching.current);
    if (branch === null) setBranch(slug);
    else if (branch !== slug) switching.current = setTimeout(() => setBranch(slug), SWITCH_DELAY);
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

  const transition = useMenuTransition();
  return (
    <div
      ref={ref}
      className="site-menu"
      data-open={open}
      onPointerEnter={(event) => { if (mouse(event)) show(); }}
      onPointerLeave={(event) => { if (mouse(event)) { clearTimeout(timer.current); timer.current = setTimeout(hide, CLOSE_DELAY); } }}
      onPointerDown={(event) => { touch.current = mouse(event) ? null : { open, branch }; }}
      onClickCapture={(event) => {
        // The first tap opens a level. The next one follows its link.
        const link = (event.target as HTMLElement).closest("a");
        const target = link?.dataset.branch;
        const before = touch.current;
        touch.current = null;
        const closed = before && (target ? before.branch !== target : !before.open);
        if (closed && (target || link?.classList.contains("site-nav-link"))) {
          event.preventDefault();
          event.stopPropagation();
          show();
          if (target) setBranch(target);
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
            <Branches.Provider value={{ branch, setBranch, point }}>{panel}</Branches.Provider>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** A row that opens downwards, for the phone and tablet menu. */
export function MenuBranch({ label, head, className, children }: { label: string; head: ReactNode; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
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
