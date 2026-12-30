import type { CSSProperties } from "react";

/*
 * Hover effects for products that don't come on a roll. They sit over the
 * product photo and move with it. The motion is in app/products/products.css.
 */
export type PieceEffect = "keys" | "bands" | "set";

const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

// Outlines of the keys in the keypad photo, for clip-path.
const keys = [
  "23.8% 16.5%, 27.8% 19.8%, 23.8% 25.5%, 19.4% 21.9%", // Q
  "28.2% 20.1%, 33.4% 24.2%, 29.3% 30.1%, 24.2% 25.8%", // W
  "33.7% 24.5%, 39.0% 29.0%, 34.9% 34.8%, 29.7% 30.4%", // E
  "39.4% 29.3%, 44.6% 33.7%, 40.6% 39.5%, 35.3% 35.1%", // R
  "45.0% 34.1%, 50.8% 38.8%, 46.9% 44.8%, 41.0% 39.9%", // T
  "51.2% 39.1%, 56.9% 43.8%, 53.0% 50.0%, 47.3% 45.1%", // Y
  "57.3% 44.1%, 62.7% 48.6%, 58.9% 54.9%, 53.4% 50.3%", // U
  "63.1% 49.0%, 68.7% 53.7%, 65.0% 60.0%, 59.3% 55.2%", // I
  "69.2% 54.1%, 75.1% 59.0%, 71.6% 65.6%, 65.4% 60.4%", // O
  "75.5% 59.4%, 81.2% 63.8%, 77.4% 70.0%, 72.0% 65.9%", // P
  "19.1% 22.4%, 24.9% 27.4%, 20.7% 33.0%, 14.8% 27.9%", // A
  "25.3% 27.7%, 30.7% 32.1%, 26.3% 37.5%, 21.2% 33.3%", // S
  "31.1% 32.4%, 36.2% 36.6%, 31.9% 42.3%, 26.7% 37.9%", // D
  "36.6% 37.0%, 42.1% 41.6%, 37.5% 47.4%, 32.3% 42.6%", // F
  "42.5% 41.9%, 48.1% 46.4%, 43.4% 52.2%, 38.0% 47.7%", // G
  "48.5% 46.8%, 54.1% 51.5%, 49.9% 57.3%, 43.9% 52.6%", // H
  "54.5% 51.8%, 60.2% 56.5%, 55.9% 62.5%, 50.4% 57.7%", // J
  "60.6% 56.8%, 66.4% 61.6%, 61.9% 67.6%, 56.3% 62.9%", // K
  "66.8% 61.9%, 72.6% 66.8%, 68.0% 72.7%, 62.3% 68.0%", // L
  "20.8% 33.7%, 25.9% 38.0%, 21.8% 44.1%, 16.4% 39.6%", // Z
  "26.3% 38.3%, 31.6% 42.7%, 27.6% 48.6%, 22.2% 44.5%", // X
  "32.0% 43.1%, 37.2% 47.8%, 33.5% 53.5%, 28.0% 48.9%", // C
  "37.6% 48.2%, 43.1% 52.7%, 39.2% 58.5%, 33.9% 53.8%", // V
  "43.5% 53.0%, 49.6% 57.8%, 45.6% 63.8%, 39.7% 58.8%", // B
  "50.1% 58.1%, 55.6% 63.0%, 51.6% 69.0%, 46.0% 64.2%", // N
  "35.4% 56.8%, 51.5% 70.5%, 47.1% 78.5%, 30.4% 63.9%", // Space
];

// The keys sink and spring back, one after another, as if someone were typing.
function Keys({ image }: { image: string }) {
  return keys.map((outline, i) => (
    <span key={i} className="pd-key" style={vars({ "--outline": `polygon(${outline})`, "--photo": `url("${image}")`, "--order": (i * 7) % keys.length })}><i /><i /></span>
  ));
}

// Where each band lands, in the photo's pixels from the loose pile, and how far it turns.
const bands: [colour: string, x: number, y: number, turn: number, size: number][] = [
  ["#f4452b", -205, -150, -24, 1],
  ["#ffc414", -128, -196, 18, 1.12],
  ["#5aa52a", -36, -182, -12, 0.92],
  ["#ffc414", 34, -128, 34, 1.05],
  ["#f4452b", 20, -62, -30, 1.1],
  ["#5aa52a", -238, -66, 26, 0.95],
  ["#ff8a1c", -62, -104, 8, 0.86],
];

// Bands jump out of the pack and keep stretching while the card is active.
function Bands() {
  return (
    <svg className="pd-bands-art" viewBox="0 0 331 259" fill="none">
      {bands.map(([colour, x, y, turn, size], i) => (
        <g key={i} className="pd-band" style={vars({ "--x": `${x}px`, "--y": `${y}px`, "--turn": `${turn}deg`, "--size": size, "--order": i })}>
          <g>
            <path d="M-24 1C-25-13-9-17 3-15 17-14 26-9 25 2 24 14 9 16-4 15-16 14-23 11-24 1Z" stroke="#000" strokeOpacity="0.16" strokeWidth="5" transform="translate(1.5 3)" />
            <path d="M-24 1C-25-13-9-17 3-15 17-14 26-9 25 2 24 14 9 16-4 15-16 14-23 11-24 1Z" stroke={colour} strokeWidth="4.6" />
            <path d="M-20-7C-15-13-6-14 3-13" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </svg>
  );
}

// The items of the stationery photo, each with its own way out.
const items: [name: string, x: number, y: number, turn: number, origin: string][] = [
  ["envelope", 5, 1, 5, "59% 50%"],
  ["notebook", -8, -7, -7, "37% 30%"],
  ["pad", -8, 6, -5, "37% 67%"],
  ["notes", 5, -7, 12, "62% 22%"],
  ["clip", 11, -5, 24, "73% 32%"],
  ["tape", 11, 9, 14, "66% 75%"],
];

// The set opens up and every item floats a little on its own.
function Set() {
  return items.map(([name, x, y, turn, origin], i) => (
    <span key={name} className="pd-item" style={vars({ "--x": `${x}%`, "--y": `${y}%`, "--turn": `${turn}deg`, "--origin": origin, "--order": i })}>
      <i style={{ backgroundImage: `url("/images/products/set-${name}.webp")` }} />
    </span>
  ));
}

export function ProductPieces({ effect, image }: { effect: PieceEffect; image: string }) {
  return (
    <span aria-hidden="true" className="pd-pieces">
      {effect === "keys" ? <Keys image={image} /> : effect === "bands" ? <Bands /> : <Set />}
    </span>
  );
}
