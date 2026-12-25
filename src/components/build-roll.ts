import * as THREE from "three";

// Rebuilds a tape roll as real geometry from the ellipses traced on its photo.
// Input is in photo pixels (y down); output is centred on the roll, y up.

type Point = [number, number];
type Ellipse = { cx: number; cy: number; a: number; b: number; U: Point; V: Point };
type Sample = { p: number[]; t: number[]; n: number[] };

export type RollOutline = { z: number; face: number[]; hole: number[]; back: number[] };

const SEGMENTS = 112;
const DEPTH = 40;

function ellipse([cx, cy, hx, hy, sxy]: number[]): Ellipse {
  const mean = (hx * hx + hy * hy) / 2;
  const diff = (hx * hx - hy * hy) / 2;
  const r = Math.hypot(diff, sxy);
  const angle = 0.5 * Math.atan2(sxy, diff);
  return {
    cx, cy,
    a: Math.sqrt(mean + r),
    b: Math.sqrt(mean - r),
    U: [Math.cos(angle), Math.sin(angle)],
    V: [-Math.sin(angle), Math.cos(angle)],
  };
}

const flip = ([x, y]: Point): Point => [-x, -y];
const dot = (p: Point, q: Point) => p[0] * q[0] + p[1] * q[1];
const mix = (p: number[], q: number[], t: number) => p.map((n, i) => n + (q[i] - n) * t);

function at(e: Ellipse, c: number, s: number, k = 1): Point {
  return [
    e.cx + k * (e.a * c * e.U[0] + e.b * s * e.V[0]),
    e.cy + k * (e.a * c * e.U[1] + e.b * s * e.V[1]),
  ];
}

function point(e: Ellipse, c: number, s: number, z: number) {
  return [...at(e, c, s), z - s * Math.sqrt(e.a ** 2 - e.b ** 2)];
}

export function buildRoll(roll: RollOutline, [width, height]: number[]) {
  const face = ellipse(roll.face);
  const hole = ellipse(roll.hole);
  const back = ellipse(roll.back);

  // V must point the way the open end faces, U must agree between ellipses.
  const dir: Point = [face.cx - back.cx, face.cy - back.cy];
  for (const e of [face, hole, back]) {
    if (dot(e.V, dir) < 0) e.V = flip(e.V);
    if (dot(e.U, face.U) < 0) e.U = flip(e.U);
  }
  const core = hole.a / face.a;
  const backHole = { ...back, a: back.a * core, b: back.b * core };

  const cos = face.b / face.a;
  const sin = Math.sqrt(1 - cos * cos);
  const length = (Math.hypot(...dir) * cos) / sin;

  // Only the inner wall near the opening is in the photo, so deeper parts fold
  // back over it instead of stretching its edge.
  const inHole = ([x, y]: number[]) => {
    const d: Point = [x - hole.cx, y - hole.cy];
    return Math.hypot(dot(d, hole.U) / hole.a, dot(d, hole.V) / hole.b) <= 0.96;
  };
  const wall = Array.from({ length: SEGMENTS + 1 }, (_, i) => {
    const phi = (i / SEGMENTS) * Math.PI * 2;
    const s = 0.4 + 0.6 * Math.abs(Math.sin(phi));
    const c = Math.sign(Math.cos(phi)) * Math.sqrt(1 - s * s);
    const from = at(hole, c, s, 0.95);
    const to = at(backHole, c, s, 0.95);
    let seen = 0.02;
    while (seen < 1 && inHole(mix(from, to, seen + 0.01))) seen += 0.01;
    return { from, to, seen };
  });
  const innerWall = (i: number, t: number) => {
    const { from, to, seen } = wall[i];
    const fold = (t / seen) % 2;
    return mix(from, to, seen * (fold > 1 ? 2 - fold : fold));
  };

  const mid = [(face.cx + back.cx) / 2, (face.cy + back.cy) / 2, -length / 2];
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];

  function sheet(steps: number, sample: (c: number, s: number, t: number, i: number) => Sample) {
    const start = position.length / 3;
    for (let j = 0; j <= steps; j++) {
      for (let i = 0; i <= SEGMENTS; i++) {
        const phi = (i / SEGMENTS) * Math.PI * 2;
        const { p, t, n } = sample(Math.cos(phi), Math.sin(phi), j / steps, i);
        position.push(p[0] - mid[0], mid[1] - p[1], p[2] - mid[2]);
        normal.push(n[0], -n[1], n[2]);
        uv.push(t[0] / width, 1 - t[1] / height);
      }
    }
    for (let j = 0; j < steps; j++) {
      for (let i = 0; i < SEGMENTS; i++) {
        const k = start + j * (SEGMENTS + 1) + i;
        index.push(k, k + 1, k + SEGMENTS + 1, k + 1, k + SEGMENTS + 2, k + SEGMENTS + 1);
      }
    }
  }

  const axis = [face.V[0] * sin, face.V[1] * sin, cos];
  const radial = (c: number, s: number, sign: number) => [
    sign * (c * face.U[0] + s * cos * face.V[0]),
    sign * (c * face.U[1] + s * cos * face.V[1]),
    sign * -s * sin,
  ];

  // Sides the camera never saw borrow the mirrored visible side, so seams match.
  sheet(DEPTH, (c, s, t) => ({
    p: mix(point(face, c, s, 0), point(back, c, s, -length), t),
    t: mix(at(face, c, -Math.abs(s), 0.99), at(back, c, -Math.abs(s), 0.99), t),
    n: radial(c, s, 1),
  }));
  sheet(DEPTH, (c, s, t, i) => ({
    p: mix(point(hole, c, s, 0), point(backHole, c, s, -length), t),
    t: innerWall(i, t),
    n: radial(c, s, -1),
  }));
  const cap = (outer: Ellipse, inner: Ellipse, z: number, n: number[]) =>
    (c: number, s: number, t: number): Sample => ({
      p: mix(point(outer, c, s, z), point(inner, c, s, z), t),
      t: mix(at(face, c, s, 0.985), at(hole, c, s, 1.02), t),
      n,
    });
  sheet(4, cap(face, hole, 0, axis));
  sheet(4, cap(back, backHole, -length, axis.map((n) => -n)));

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return {
    geometry,
    centre: new THREE.Vector3(mid[0], -mid[1], roll.z + mid[2]),
    axis: new THREE.Vector3(axis[0], -axis[1], axis[2]).normalize(),
    radius: face.a,
    length: Math.hypot(Math.hypot(...dir), length),
  };
}
