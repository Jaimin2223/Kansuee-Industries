"use client";

import Image from "next/image";
import { ExternalLink, X } from "lucide-react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { directionsUrl, manufacturingBase as base, supplyLocations } from "@/data/supply-network";
import { useGoogleMap } from "@/lib/google-map";
import { easeOut, Reveal, useReducedMotion } from "./site-shell";
import "./supply-map.css";

type Point = { x: number; y: number };

// With this key the section is a real Google map. Without it, or if Google can't load, it is the drawn map.
const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
const network = [base, ...supplyLocations];

// Below this width the details open under the map (see supply-map.css).
const smallScreen = "(max-width: 1199px)";
const watchScreen = (update: () => void) => {
  const query = window.matchMedia(smallScreen);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
};

// world-map.svg is drawn in this Miller projection, so real coordinates land on the right spot.
const map = { width: 1000, height: 491, centreLng: 11, topLat: 83.7 };
const miller = (lat: number) => 1.25 * Math.log(Math.tan(Math.PI / 4 + (0.4 * lat * Math.PI) / 180));
const round = (value: number) => Math.round(value * 100) / 100; // Keeps server and browser output identical.

function project({ lat, lng }: { lat: number; lng: number }) {
  return {
    x: round(((lng - map.centreLng) / 360 + 0.5) * map.width),
    y: round((map.width / (2 * Math.PI)) * (miller(map.topLat) - miller(lat))),
  };
}

const drawnPoints: Record<string, Point> = Object.fromEntries(network.map((place) => [place.id, project(place)]));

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
const seconds = (id: string) => round(1.6 + Math.hypot(drawnPoints[id].x - drawnPoints[base.id].x, drawnPoints[id].y - drawnPoints[base.id].y) / 190);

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
  const nearby = useInView(mapRef, { margin: "600px", once: true });
  const small = useSyncExternalStore(watchScreen, () => window.matchMedia(smallScreen).matches, () => false);
  const google = useGoogleMap(googleRef, googleKey, nearby, network);
  const onGoogle = Boolean(googleKey) && !google.failed;
  const live = onGoogle && google.pane && google.points ? { pane: google.pane, points: google.points } : null;
  const points = live ? live.points : drawnPoints;
  // Percentages of the drawn map, or pixels in Google's moving layer.
  const at = ({ x, y }: Point) => (live ? { "--x": `${x}px`, "--y": `${y}px` } : { "--x": `${round(x / 10)}%`, "--y": `${round((y / map.height) * 100)}%` }) as CSSProperties;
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

  const pin = (id: string, name: string, order: number) => (
    <motion.button
      key={id}
      type="button"
      className={`sm-pin${id === base.id ? " sm-pin-base" : ""}`}
      style={at(points[id])}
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

  const routesAndPins = (
    <>
      <motion.svg className="sm-routes" viewBox={live ? undefined : `0 0 ${map.width} ${map.height}`} aria-hidden="true" variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }} transition={reduce ? { duration: 0 } : { duration: 0.8, delay: 0.7 }}>
        {supplyLocations.map(({ id }) => {
          const route = routeBetween(points[base.id], points[id]);
          return (
            <g key={id} data-state={routeState(id)} style={{ "--seconds": `${seconds(id)}s` } as CSSProperties}>
              <path className="sm-line" d={route} />
              <path className="sm-dots" d={route} />
              <path className="sm-traveller" d={route} pathLength={100} />
            </g>
          );
        })}
      </motion.svg>
      {supplyLocations.map(({ id, name }, i) => pin(id, name, i + 1))}
      {pin(base.id, base.name, 0)}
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
            style={{ ...at(points[(place ?? base).id]), "--align": `${align}%`, transformOrigin: side === "left" ? `100% ${align}%` : `${align}% ${side === "above" ? "100%" : "0%"}` } as CSSProperties}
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

  return (
    <div className="sm" role="group" aria-label="Supply network map" onKeyDown={(event) => { if (event.key === "Escape") setSelected(null); }}>
      <motion.div ref={mapRef} className="sm-map" data-google={onGoogle} data-moving={onScreen && !reduce} initial="hidden" animate={reduce ? "shown" : undefined} whileInView="shown" viewport={{ once: true, amount: 0.25 }}>
        {!onGoogle && (
          <motion.div className="sm-land" variants={{ hidden: { opacity: 0, scale: 0.96 }, shown: { opacity: 1, scale: 1 } }} transition={reduce ? { duration: 0 } : { duration: 0.9, ease: easeOut }}>
            <Image src="/images/world-map.svg" alt="" fill unoptimized />
          </motion.div>
        )}
        {onGoogle && <div ref={googleRef} className="sm-google" />}
        {live
          ? createPortal(<motion.div className="sm-layer" initial="hidden" animate="shown">{routesAndPins}{!small && details}</motion.div>, live.pane)
          : !onGoogle && routesAndPins}
      </motion.div>

      {(!live || small) && details}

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
