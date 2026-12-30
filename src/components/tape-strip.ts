import * as THREE from "three";

// The length of tape a roll pays out while its card is hovered. It lies flat
// behind the rolls and ends in a torn, zigzag edge.

export type StripLook = { colour: string; edge: string; sheen: number; seam?: boolean; /** Cut straight instead of torn. */ straight?: boolean };

const COLUMNS = 24;
const TEETH = 9;
const ROWS = TEETH * 2;

function paint({ colour, edge, sheen, seam }: StripLook) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, 512, 128);
  // Soft light bands across the tape, spaced so the pattern repeats cleanly.
  for (const [x, w] of [[60, 90], [230, 40], [350, 110]]) {
    const band = ctx.createLinearGradient(x, 0, x + w, 0);
    band.addColorStop(0, "rgba(255,255,255,0)");
    band.addColorStop(0.5, `rgba(255,255,255,${sheen})`);
    band.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = band;
    ctx.fillRect(x, 0, w, 128);
  }
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, 512, 2);
  ctx.fillRect(0, 126, 512, 2);
  if (seam) ctx.fillRect(0, 63, 512, 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

export function buildStrip(look: StripLook, height: number, direction: 1 | -1) {
  const count = (COLUMNS + 1) * (ROWS + 1);
  const position = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  const uv = new THREE.BufferAttribute(new Float32Array(count * 2), 2);
  const normal = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  const index: number[] = [];
  for (let c = 0; c <= COLUMNS; c++) {
    for (let r = 0; r <= ROWS; r++) {
      const k = c * (ROWS + 1) + r;
      normal.setXYZ(k, 0, 0, 1);
      if (c < COLUMNS && r < ROWS) index.push(k, k + 1, k + ROWS + 1, k + 1, k + ROWS + 2, k + ROWS + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", position);
  geometry.setAttribute("uv", uv);
  geometry.setAttribute("normal", normal);
  geometry.setIndex(index);

  const texture = paint(look);
  const material = new THREE.MeshPhongMaterial({
    color: "#000000", emissive: "#ffffff", emissiveMap: texture,
    specular: "#222222", shininess: 30, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  const tooth = height / TEETH / 2;
  const bite = look.straight ? 0 : tooth;

  return {
    mesh,
    /** length in roll units; loose = 1 while the end is still in the air, 0 once stuck down. */
    update(length: number, loose: number) {
      mesh.visible = length > tooth * 2;
      if (!mesh.visible) return;
      for (let c = 0; c <= COLUMNS; c++) {
        const along = c / COLUMNS;
        const lift = loose * height * 0.5 * along ** 4;
        for (let r = 0; r <= ROWS; r++) {
          const k = c * (ROWS + 1) + r;
          const x = along * length - (c === COLUMNS && r % 2 ? bite : 0);
          position.setXYZ(k, x * direction, (r / ROWS - 0.5) * height, lift);
          // Measured from the torn end, so the print travels out with the tape.
          uv.setXY(k, (length - x) / (height * 4), r / ROWS);
        }
      }
      position.needsUpdate = true;
      uv.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      texture.dispose();
    },
  };
}
