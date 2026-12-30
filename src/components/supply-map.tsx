"use client";

import { ExternalLink, Maximize2, X } from "lucide-react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { directionsUrl, manufacturingBase as base, supplyLocations } from "@/data/supply-network";
import { useGoogleMap } from "@/lib/google-map";
import { easeOut, Reveal, useReducedMotion } from "./site-shell";
import "./supply-map.css";

type Point = { x: number; y: number };

// With this key visitors can move and zoom the Google map. Without it, or if Google refuses it,
// the map is Google's free embed, held still so the pins stay on their places.
const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
const network = [base, ...supplyLocations];

// Below this width the details open under the map (see supply-map.css).
const smallScreen = "(max-width: 1199px)";
const watchScreen = (update: () => void) => {
  const query = window.matchMedia(smallScreen);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
};

const round = (value: number) => Math.round(value * 10) / 10;

// The embed only shows whole zoom levels, so narrow maps are drawn at `fits` pixels wide and scaled down.
const embeds = {
  wide: { zoom: 2, lat: 22, lng: 33, fits: 780 },
  phone: { zoom: 1, lat: 15, lng: 33, fits: 390 },
};
const mercator = (lat: number) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;

function placeOnEmbed(width: number, height: number) {
  const view = width < 520 ? embeds.phone : embeds.wide;
  const scale = Math.min(1, width / view.fits);
  const world = 256 * 2 ** view.zoom * scale;
  const points: Record<string, Point> = Object.fromEntries(network.map(({ id, lat, lng }) => [id, {
    x: round(width / 2 + ((lng - view.lng) / 360) * world),
    y: round(height / 2 + (mercator(lat) - mercator(view.lat)) * world),
  }]));
  return { points, scale, src: `https://www.google.com/maps?ll=${view.lat},${view.lng}&z=${view.zoom}&hl=en&gl=IN&output=embed` };
}

/** A curve from Ahmedabad: north-western routes sag, the others arch over the land. */
function routeBetween(start: Point, end: Point) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const bow = dx < 0 && dy > 0 ? -0.24 : 0.2;
  const x = round((start.x + end.x) / 2 + dy * bow);
  const y = round((start.y + end.y) / 2 - dx * bow);
  return `M${start.x} ${start.y}Q${x} ${y} ${end.x} ${end.y}`;
}

// How long the leading dot takes, by distance.
const seconds = (place: { lat: number; lng: number }) => round(1.6 + Math.hypot(place.lng - base.lng, place.lat - base.lat) / 60);

const factoryShape = "M0 11V0h3v5l4-2.6V5l4-2.6V11Zm2-3v1.5h1.6V8Zm3 0v1.5h1.6V8Zm3 0v1.5h1.6V8Z";
const FactoryIcon = () => <svg viewBox="0 0 11 11" aria-hidden="true"><path fillRule="evenodd" d={factoryShape} fill="currentColor" /></svg>;

const pinShape = "M15 0A15 15 0 0 0 0 15c0 11 15 26 15 26s15-15 15-26A15 15 0 0 0 15 0Z";

export function SupplyMap() {
  const reduce = useReducedMotion();
  const mapRef = useRef<HTMLDivElement>(null);
  const onScreen = useInView(mapRef, { margin: "80px" });
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const googleRef = useRef<HTMLDivElement>(null);
  const seen = useInView(mapRef, { once: true, amount: 0.25 });
  const nearby = useInView(mapRef, { margin: "600px", once: true });
  const small = useSyncExternalStore(watchScreen, () => window.matchMedia(smallScreen).matches, () => false);
  const google = useGoogleMap(googleRef, googleKey, nearby, network);
  const embedded = !googleKey || google.failed;
  const live = !embedded && google.pane && google.points ? { pane: google.pane, points: google.points } : null;

  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  useEffect(() => {
    const box = mapRef.current;
    if (!box || !embedded) return;
    const watch = new ResizeObserver(() => setSize({ width: box.clientWidth, height: box.clientHeight }));
    watch.observe(box);
    return () => watch.disconnect();
  }, [embedded]);
  const embed = embedded && size ? placeOnEmbed(size.width, size.height) : null;

  const points = (live ?? embed)?.points;
  const at = ({ x, y }: Point) => ({ "--x": `${x}px`, "--y": `${y}px` }) as CSSProperties;
  const place = supplyLocations.find(({ id }) => id === selected);
  const { side, align } = (place ?? base).popup;

  // Slide the Google map just enough to show the chosen pin and its open popup.
  const showChosen = () => {
    const box = live && googleRef.current?.getBoundingClientRect();
    const parts = [...(googleRef.current?.querySelectorAll(".sm-popup, .sm-pin[aria-pressed='true']") ?? [])].map((part) => part.getBoundingClientRect());
    if (!box || !parts.length) return;
    const edge = 14;
    const left = Math.min(...parts.map((part) => part.left)) - box.left - edge;
    const top = Math.min(...parts.map((part) => part.top)) - box.top - edge;
    const right = Math.max(...parts.map((part) => part.right)) - box.right + edge;
    const bottom = Math.max(...parts.map((part) => part.bottom)) - box.bottom + edge + 14; // Google's credits line.
    const x = left < 0 ? left : Math.max(right, 0);
    const y = top < 0 ? top : Math.max(bottom, 0);
    if (x || y) google.mapRef.current?.panBy(x, y);
  };

  // Ahmedabad is the start of every route, so choosing it shows them all.
  const lit = [hovered, selected].find((id) => id && id !== base.id);
  const routeState = (id: string) => (!lit ? undefined : lit === id ? "on" : "off");

  const pin = (id: string, name: string, order: number, point: Point) => (
    <motion.button
      key={id}
      type="button"
      className={`sm-pin${id === base.id ? " sm-pin-base" : ""}`}
      style={at(point)}
      data-state={routeState(id)}
      aria-pressed={selected === id}
      aria-label={id === base.id ? `${name}, manufacturing base` : `${name}, supply location`}
      onClick={() => setSelected(id)}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(id); }}
      onPointerLeave={() => setHovered(null)}
      variants={{ hidden: { opacity: 0, y: -18 }, shown: { opacity: 1, y: 0 } }}
      transition={reduce ? { duration: 0 } : { duration: 0.55, ease: easeOut, delay: 0.3 + order * 0.09 }}
    >
      <span className="sm-pulse" aria-hidden="true" />
      <svg viewBox="0 0 30 41" aria-hidden="true">
        <path d={pinShape} />
        {id !== base.id && <circle cx="15" cy="15" r="4.9" />}
      </svg>
      {id === base.id && <FactoryIcon />}
      <span className="sm-tag" data-hidden={selected === id} aria-hidden="true"><b>{name}</b>{id === base.id ? "Manufacturing Base" : "Supply Locations"}</span>
    </motion.button>
  );

  const routesAndPins = points && (
    <>
      <motion.svg className="sm-routes" aria-hidden="true" variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }} transition={reduce ? { duration: 0 } : { duration: 0.8, delay: 0.7 }}>
        {supplyLocations.map((location) => {
          const { id } = location;
          const route = routeBetween(points[base.id], points[id]);
          return (
            <g key={id} data-state={routeState(id)} style={{ "--seconds": `${seconds(location)}s` } as CSSProperties}>
              <path className="sm-line" d={route} />
              <path className="sm-dots" d={route} />
              <path className="sm-traveller" d={route} pathLength={100} />
            </g>
          );
        })}
      </motion.svg>
      {supplyLocations.map(({ id, name }, i) => pin(id, name, i + 1, points[id]))}
      {pin(base.id, base.name, 0, points[base.id])}
    </>
  );

  const details = (
    <div className="sm-popup-area" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {selected && (
          <motion.div
            key={selected}
            className="sm-popup"
            data-side={side}
            data-base={!place}
            style={{ ...(points && at(points[(place ?? base).id])), "--align": `${align}%`, transformOrigin: side === "left" ? `100% ${align}%` : `${align}% ${side === "above" ? "100%" : "0%"}` } as CSSProperties}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.86 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: reduce ? 0 : 0.32, ease: easeOut } }}
            onAnimationComplete={(played) => { if (typeof played === "object" && "opacity" in played && played.opacity === 1) showChosen(); }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.92, transition: { duration: reduce ? 0 : 0.14 } }}
          >
            <button type="button" className="sm-close" aria-label="Close location details" onClick={() => setSelected(null)}><X aria-hidden="true" /></button>
            <h3>{place ? place.name : base.name}</h3>
            {place ? (
              <dl>
                <div><dt>Supply Location</dt><dd>{place.supplyLocation}</dd></div>
                <div><dt>Region</dt><dd>{place.region}</dd></div>
                <div><dt>Supplied From</dt><dd>Ahmedabad, India</dd></div>
              </dl>
            ) : (
              <>
                <p className="sm-kind">Manufacturing Base</p>
                <p><b>{base.company}</b>{base.address}</p>
                <a href={directionsUrl} target="_blank" rel="noopener noreferrer">Get Directions <ExternalLink aria-hidden="true" /></a>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const layer = <motion.div className="sm-layer" initial="hidden" animate={seen || reduce ? "shown" : "hidden"}>{routesAndPins}{!small && details}</motion.div>;

  return (
    <div className="sm" role="group" aria-label="Supply network map" onKeyDown={(event) => { if (event.key === "Escape") setSelected(null); }}>
      <div ref={mapRef} className="sm-map" data-moving={onScreen && !reduce}>
        {embedded ? (
          <div className="sm-embed">
            {embed && nearby && (
              <iframe
                src={embed.src}
                title="World map by Google"
                tabIndex={-1}
                referrerPolicy="strict-origin-when-cross-origin"
                style={{ width: `${100 / embed.scale}%`, height: `${100 / embed.scale}%`, scale: embed.scale }}
              />
            )}
            <span className="sm-hold" aria-hidden="true" />
            <a className="sm-larger" href="https://www.google.com/maps/@22,60,3z" target="_blank" rel="noopener noreferrer" aria-label="Open a larger map in Google Maps"><Maximize2 aria-hidden="true" /></a>
          </div>
        ) : (
          <div ref={googleRef} className="sm-google" />
        )}
        {live ? createPortal(layer, live.pane) : embed && layer}
      </div>

      {small && details}

      <ul className="sm-list">
        {supplyLocations.map(({ id, name }) => (
          <li key={id}><button type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}>{name}</button></li>
        ))}
      </ul>

      <Reveal className="sm-legend">
        <span><i className="sm-key-base"><FactoryIcon /></i>Manufacturing Base</span>
        <span><i><svg viewBox="0 0 30 41" aria-hidden="true"><path fillRule="evenodd" d={`${pinShape}M15 9.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z`} fill="currentColor" /></svg></i>Supply Locations</span>
        <small>Illustrative network pins – locations to be confirmed.</small>
      </Reveal>
    </div>
  );
}
