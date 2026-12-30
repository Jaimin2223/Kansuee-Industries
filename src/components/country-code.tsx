"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { countries, findCountry } from "@/data/countries";
import { easeOut, useReducedMotion } from "./site-shell";

// "91", "+91", "ind" and "cote" all find what they should.
const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/’/g, "'").toLowerCase();
function search(query: string) {
  const text = plain(query.trim());
  if (!text) return countries;
  const digits = text.replace(/^\+/, "");
  if (/^\d+$/.test(digits)) return countries.filter(({ dial }) => dial.startsWith(digits)).sort((a, b) => a.dial.length - b.dial.length);
  const starts = countries.filter(({ name }) => plain(name).startsWith(text));
  return [...starts, ...countries.filter((country) => !starts.includes(country) && (plain(country.name).includes(text) || country.iso.toLowerCase() === text))];
}

/** The calling code beside the phone number: a button that opens a searchable list of every country. */
export function CountryCode({ value, disabled, onChange }: { value: string; disabled: boolean; onChange: (iso: string) => void }) {
  const id = useId();
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const chosen = findCountry(value);
  const found = search(query);

  function show() {
    setQuery("");
    setActive(Math.max(0, countries.findIndex(({ iso }) => iso === value)));
    setOpen(true);
  }
  function hide(focus = true) {
    setOpen(false);
    if (focus) buttonRef.current?.focus();
  }
  function choose(iso: string | undefined) {
    if (!iso) return;
    onChange(iso);
    hide();
  }

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  // Moves only the list, never the page.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[active] as HTMLElement | undefined;
    if (!open || !list || !item) return;
    const top = item.offsetTop - list.offsetTop;
    if (top < list.scrollTop || top + item.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top - (list.clientHeight - item.offsetHeight) / 2;
  }, [open, active, query]);

  function onKeyDown(event: KeyboardEvent) {
    const steps: Record<string, number> = { ArrowDown: active + 1, ArrowUp: active - 1, PageDown: active + 6, PageUp: active - 6 };
    if (event.key in steps) setActive(Math.min(found.length - 1, Math.max(0, steps[event.key])));
    else if (event.key === "Enter") choose(found[active]?.iso);
    else if (event.key === "Escape") hide();
    else {
      if (event.key === "Tab") hide(false);
      return;
    }
    event.preventDefault();
  }

  return (
    <div ref={rootRef} className="cc">
      <button
        ref={buttonRef}
        type="button"
        className="cc-button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country code: ${chosen ? `${chosen.name}, +${chosen.dial}` : "not chosen"}`}
        onClick={() => (open ? hide() : show())}
        onKeyDown={(event) => { if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) { event.preventDefault(); show(); } }}
      >
        <span>{chosen?.name ?? "Country"}</span>
        {chosen && <b>(+{chosen.dial})</b>}
        <ChevronDown aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="cc-panel"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: easeOut }}
          >
            <div className="cc-search">
              <Search aria-hidden="true" />
              <input
                autoFocus
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls={`${id}list`}
                aria-activedescendant={found[active] && `${id}${found[active].iso}`}
                aria-label="Search country or code"
                placeholder="Search country or code"
                autoComplete="off"
                value={query}
                onChange={(event) => { setQuery(event.target.value); setActive(0); }}
                onKeyDown={onKeyDown}
              />
            </div>
            <ul ref={listRef} id={`${id}list`} role="listbox" aria-label="Country codes">
              {found.map(({ iso, name, dial }, i) => (
                <li
                  key={iso}
                  id={`${id}${iso}`}
                  role="option"
                  aria-selected={iso === value}
                  data-active={i === active}
                  onPointerMove={() => { if (i !== active) setActive(i); }}
                  onClick={() => choose(iso)}
                >
                  <span>{name}</span>
                  {iso === value && <Check aria-hidden="true" />}
                  <b>+{dial}</b>
                </li>
              ))}
            </ul>
            {!found.length && <p role="status">No country found.</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
