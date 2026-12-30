"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildStrip, type StripLook } from "./tape-strip";

/*
 * Hover scenes for products without a traced 3D photo (see product-tape-preview).
 * Each roll is modelled at the size and angle it has in its photo, so the photo
 * hands over to it unnoticed. It then turns and pays out its material.
 */
export type RollModel = "double-sided" | "cover";

const BLEED = { x: 70, top: 85, bottom: 55 };
const FOV = 24;
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);

type Scene = {
  /** Height of the product photo, in the pixels the model is measured in. */
  photoHeight: number;
  model: THREE.Group;
  /** The part that turns while it pays out. */
  roll: THREE.Object3D;
  rest: THREE.Quaternion;
  open: THREE.Quaternion;
  offset: THREE.Vector3;
  radius: number;
  width: number;
  strip: StripLook;
  direction: 1 | -1;
  shift: number;
  rise: number;
  grow: number;
  /** How far the material runs past the card, in pixels. */
  overhang: number;
};

const material = (options: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.62, ...options });

// The end of a roll: layers of tape around a card core.
function paintRings(core: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#e4dfd7";
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    ctx.strokeStyle = i % 2 ? "#c9bfb0" : "#bdb2a1";
    ctx.beginPath();
    ctx.arc(512, 512, 512 * (core + ((1 - core) * (i + 0.6)) / 9), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#a97a48";
  ctx.beginPath();
  ctx.arc(512, 512, 512 * core, 0, Math.PI * 2);
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function doubleSided(): Scene {
  const [radius, core, hole, width] = [114, 88.5, 82, 96];
  const roll = new THREE.Group();
  const side = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 112, 1, true), material({ color: "#ffcb33" }));
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(hole, hole, width, 112, 1, true), material({ color: "#dcdbe6", side: THREE.BackSide }));
  const rings = paintRings(core / radius);
  for (const end of [1, -1]) {
    const cap = new THREE.Mesh(new THREE.RingGeometry(hole, radius, 112), material({ map: rings }));
    cap.rotation.x = (-end * Math.PI) / 2;
    cap.position.y = (end * width) / 2;
    roll.add(cap);
  }
  roll.add(side, wall);
  const model = new THREE.Group();
  model.add(roll);
  return {
    photoHeight: 248,
    model,
    roll,
    rest: new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(0.718, -0.179, 0.672).normalize()),
    open: new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(0.1, 0.8, 0.6).normalize()),
    offset: new THREE.Vector3(7, 4, 0),
    radius,
    width,
    strip: { colour: "#ffd23a", edge: "#e2a71c", sheen: 0.42 },
    direction: -1,
    shift: 14,
    rise: 26,
    grow: 1.16,
    overhang: 30,
  };
}

function cover(): Scene {
  const [radius, length] = [14.5, 238];
  const along = new THREE.Vector3(-0.872, 0.45, -0.19).normalize(); // From the near end of each roll to the far one.
  const model = new THREE.Group();
  const orange = material({ color: "#f45f0c", roughness: 0.85 });
  const end = material({ color: "#d94a08" });
  const tubes = Array.from({ length: 5 }, (_, i) => {
    const tube = new THREE.Group();
    tube.add(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 40, 1, true), orange));
    for (const side of [1, -1]) {
      const cap = new THREE.Mesh(new THREE.CircleGeometry(radius, 40), end);
      cap.rotation.x = (-side * Math.PI) / 2;
      cap.position.y = (side * length) / 2;
      tube.add(cap);
    }
    const holder = new THREE.Group();
    holder.quaternion.setFromUnitVectors(Y, along);
    holder.position.set(16.1 * (2 - i), 26.5 * (2 - i), 0);
    holder.add(tube);
    model.add(holder);
    return tube;
  });
  return {
    photoHeight: 242,
    model,
    roll: tubes[0],
    rest: new THREE.Quaternion(),
    open: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.86),
    offset: new THREE.Vector3(0, 0, 0),
    radius,
    width: length,
    strip: { colour: "#fb6414", edge: "#e2520c", sheen: 0.28, straight: true },
    direction: 1,
    shift: 58,
    rise: 26,
    grow: 1,
    overhang: 4,
  };
}

const scenes: Record<RollModel, () => Scene> = { "double-sided": doubleSided, cover };

export default function ProductRollPreview({ model, active, onVisibleChange }: {
  model: RollModel;
  active: boolean;
  onVisibleChange: (visible: boolean) => void;
}) {
  const holderRef = useRef<HTMLSpanElement>(null);
  const setActive = useRef<(value: boolean) => void>(() => {});

  useEffect(() => {
    const holder = holderRef.current;
    const card = holder?.closest("article");
    if (!holder || !card) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // The photo's own hover effect stays when WebGL isn't available.
    }
    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;visibility:hidden";
    holder.append(canvas);

    const product = scenes[model]();
    const { rest, open, direction, width: stripWidth, radius } = product;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 10000);
    const key = new THREE.DirectionalLight("#ffffff", 1.7);
    key.position.set(-0.35, 0.55, 1.3);
    const strip = buildStrip(product.strip, stripWidth, direction);
    // Drawn behind the roll, so the layers never cut into each other.
    scene.add(new THREE.AmbientLight("#ffffff", 1.9), key, product.model, strip.mesh);

    const turn = new THREE.Quaternion();
    const tilt = new THREE.Quaternion();
    const tiltAxis = new THREE.Vector3();
    const up = new THREE.Vector3();
    const out = new THREE.Vector3();
    const facing = new THREE.Vector3();
    const root = new THREE.Vector3();
    const basis = new THREE.Matrix4();
    const cursor = { x: 0, y: 0 };
    const state = { lift: 0, x: 0, y: 0, tape: 0 };
    const speed = { lift: 6, x: 7, y: 7, tape: 3.4 };
    let engaged = false;
    let visible = false;
    let presenting = false;
    let disposed = false;
    let frame = 0;
    let last = 0;
    let width = 0;
    let height = 0;
    let fit = 1;

    function present(value: boolean) {
      if (presenting === value) return;
      presenting = value;
      canvas.style.visibility = value ? "visible" : "hidden";
      onVisibleChange(value);
    }

    function render(now: number) {
      frame = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const goal = {
        lift: engaged ? 1 : 0,
        x: engaged ? cursor.x : 0,
        y: engaged ? cursor.y : 0,
        // The roll turns into place before it starts to pay out, and winds up before it turns back.
        tape: engaged && state.lift > 0.55 ? 1 : 0,
      };
      if (!engaged && state.tape > 0.25) goal.lift = 1;
      let moving = false;
      for (const name of ["lift", "x", "y", "tape"] as const) {
        const gap = goal[name] - state[name];
        if (Math.abs(gap) < 0.006) state[name] = goal[name];
        else {
          state[name] += gap * (1 - Math.exp(-speed[name] * dt));
          moving = true;
        }
      }
      if (goal.tape !== (engaged ? 1 : 0) || (!engaged && goal.lift)) moving = true;
      if (!engaged && !moving) {
        present(false);
        return;
      }

      const phone = window.innerWidth < 640;
      const scale = fit * (1 + (product.grow - 1) * state.lift * (phone ? 0.4 : 1));
      turn.slerpQuaternions(rest, open, state.lift);
      tilt.setFromAxisAngle(tiltAxis.set(state.y, state.x, 0).normalize(), Math.hypot(state.x, state.y) * 0.16);
      const group = product.model;
      group.quaternion.copy(tilt).multiply(turn);
      group.scale.setScalar(scale);
      group.position.set(
        product.offset.x * scale * (1 - state.lift) - direction * product.shift * scale * state.lift,
        (BLEED.bottom - BLEED.top) / 2 + product.offset.y * scale * (1 - state.lift) + product.rise * state.lift * (phone ? 0.4 : 1),
        0,
      );
      product.roll.rotation.y = -direction * state.tape * Math.PI * 2;

      group.updateMatrixWorld(true);
      product.roll.getWorldPosition(root);
      up.set(0, 1, 0).transformDirection(product.roll.matrixWorld);
      out.copy(X).addScaledVector(up, -up.x).normalize();
      facing.crossVectors(out, up);
      strip.mesh.quaternion.setFromRotationMatrix(basis.makeBasis(out, up, facing));
      strip.mesh.scale.setScalar(scale);
      strip.mesh.position.copy(root).addScaledVector(facing, -radius * scale);
      const edge = card!.clientWidth / 2 + (phone ? Math.min(6, product.overhang) : product.overhang);
      strip.update((Math.max(0, edge - root.x * direction) / scale / out.x) * state.tape, 1 - state.tape);

      renderer.render(scene, camera);
      present(true);
      if (moving) wake();
    }

    function wake() {
      if (frame || disposed || !visible || !width || !height) return;
      if (performance.now() - last > 60) last = performance.now();
      frame = requestAnimationFrame(render);
    }

    function resize() {
      width = holder!.clientWidth;
      height = holder!.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      camera.updateProjectionMatrix();
      fit = (height - BLEED.top - BLEED.bottom) / product.photoHeight;
      wake();
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = card.getBoundingClientRect();
      cursor.x = THREE.MathUtils.clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1);
      cursor.y = THREE.MathUtils.clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1, 1);
      wake();
    };
    const fallback = () => {
      disposed = true;
      cancelAnimationFrame(frame);
      present(false);
    };
    setActive.current = (value) => { engaged = value; wake(); };
    card.addEventListener("pointermove", move);
    canvas.addEventListener("webglcontextlost", fallback);
    const sizes = new ResizeObserver(resize);
    sizes.observe(holder);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        present(false);
      }
    });
    sight.observe(card);

    return () => {
      disposed = true;
      present(false);
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      card.removeEventListener("pointermove", move);
      canvas.removeEventListener("webglcontextlost", fallback);
      setActive.current = () => {};
      product.model.traverse((part) => {
        if (!(part instanceof THREE.Mesh)) return;
        part.geometry.dispose();
        part.material.map?.dispose();
        part.material.dispose();
      });
      strip.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [model, onVisibleChange]);

  useEffect(() => { setActive.current(active); }, [active, model]);

  return (
    <span
      ref={holderRef}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ left: -BLEED.x, right: -BLEED.x, top: -BLEED.top, bottom: -BLEED.bottom }}
    />
  );
}
