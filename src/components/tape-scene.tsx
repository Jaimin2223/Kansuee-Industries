"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import rollData from "@/data/tape-rolls.json";
import { buildRoll } from "./build-roll";

export type TapeModel = keyof typeof rollData;

// Hover feel. Raise or lower these to change the effect.
const RISE = 30; // px the rolls move up, out of the card
const GROW = 1.25; // size while hovered
const LEAN = 0.16; // sideways lean while hovered, radians
const TURN = 0.5; // how far they turn after the cursor, radians
const TILT = 0.3; // how far they tilt after the cursor, radians

// Idle feel, while no card is hovered.
const FLOAT = 6; // px up and down
const SWAY = 0.12; // gentle left/right turn, radians
const SHOW_LIFT = 0.45; // how far a roll rises on its own turn (1 = full hover)
const SHOW_EVERY = 4000; // ms between one card's turn and the next
const SHOW_LENGTH = 1500; // ms a roll stays up on its turn
const RESUME_AFTER = 2500; // ms of quiet after a hover before turns start again

// The white BOPP roll already faces far right, so it can't turn further that way.
const TURN_RIGHT: Record<TapeModel, number> = { packing: 0.05, masking: 0.45, blue: 0.45 };
const GLOSS: Record<TapeModel, { specular: string; shininess: number }> = {
  blue: { specular: "#8fa4ff", shininess: 60 },
  masking: { specular: "#2b2822", shininess: 8 },
  packing: { specular: "#8a8378", shininess: 45 },
};

// The canvas is larger than its box so the rolls can leave the card uncropped.
const BLEED = { x: 70, top: 120, bottom: 70 };
const FOV = 24;

// Shared by all cards, so they take turns instead of spinning together.
type Performer = { index: number; inView: boolean; perform: (now: number) => void };
const show = { cast: new Set<Performer>(), last: -1, nextAt: 0 };

function runShow(now: number) {
  if (now < show.nextAt) return;
  const ready = [...show.cast].filter((card) => card.inView).sort((a, b) => a.index - b.index);
  if (!ready.length) return;
  const next = ready.find((card) => card.index > show.last) ?? ready[0];
  show.last = next.index;
  show.nextAt = now + SHOW_EVERY;
  next.perform(now);
}

function holdShow(now: number) {
  show.nextAt = Math.max(show.nextAt, now + RESUME_AFTER);
}

type Props = { model: TapeModel; index: number; active: boolean; onReady: () => void };

export default function TapeScene({ model, index, active, onReady }: Props) {
  const holderRef = useRef<HTMLDivElement>(null);
  const setTapped = useRef<(on: boolean) => void>(() => {});
  const readyRef = useRef(onReady);

  useEffect(() => { readyRef.current = onReady; }, [onReady]);

  useEffect(() => {
    const holder = holderRef.current;
    const card = holder?.closest("article");
    if (!holder || !card) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // No WebGL: the product photo stays in place.
    }
    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%";
    holder.append(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 10000);
    const glint = new THREE.PointLight("#ffffff", 1.5, 0, 0);
    scene.add(glint);
    const group = new THREE.Group();
    scene.add(group);

    const { size, rolls } = rollData[model];
    const built = rolls.map((roll) => buildRoll(roll, size));
    const up = built[1].axis; // the rear roll stands upright in every photo
    const bounds = new THREE.Box3();
    const loader = new THREE.TextureLoader();
    const textures: THREE.Texture[] = [];
    let disposed = false;

    const meshes = built.map(({ geometry, centre }) => {
      // The photo already holds its own lighting, so it is shown as is; only
      // the highlight that follows the cursor is added on top.
      const mesh = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({
        color: "#000000", emissive: "#ffffff", side: THREE.DoubleSide, ...GLOSS[model],
      }));
      mesh.position.copy(centre);
      mesh.updateMatrixWorld();
      bounds.expandByObject(mesh);
      group.add(mesh);
      return mesh;
    });
    const middle = bounds.getCenter(new THREE.Vector3());
    const extent = bounds.getSize(new THREE.Vector3());
    meshes.forEach((mesh) => mesh.position.sub(middle));

    let width = 0;
    let height = 0;
    let fit = 1;
    const state = { lift: 0, spin: 0, yaw: 0, pitch: 0 };
    let spinTarget = 0;
    let hovered = false;
    let focused = false;
    let tapped = false;
    let wasActive = false;
    let showUntil = 0;
    let visible = false;
    let loaded = false;
    const cursor = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;

    const lean = new THREE.Quaternion();
    const pitch = new THREE.Quaternion();
    const X = new THREE.Vector3(1, 0, 0);
    const Z = new THREE.Vector3(0, 0, 1);

    function render(now: number) {
      frame = 0;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const on = hovered || focused || tapped;
      if (hovered || focused) holdShow(now);
      runShow(now);
      const showing = now < showUntil;
      if (on && !wasActive && Math.abs(spinTarget - state.spin) < 1) spinTarget += Math.PI * 2;
      wasActive = on;

      const follow = hovered ? 1 : 0;
      const goal = {
        lift: on ? 1 : showing ? SHOW_LIFT : 0,
        spin: spinTarget,
        yaw: follow * cursor.x * (cursor.x < 0 ? TURN : TURN_RIGHT[model]),
        pitch: follow * cursor.y * TILT,
      };
      const speed = { lift: 7, spin: 4.2, yaw: 7, pitch: 7 };
      for (const key of ["lift", "spin", "yaw", "pitch"] as const) {
        const gap = goal[key] - state[key];
        if (Math.abs(gap) < 0.0005) state[key] = goal[key];
        else state[key] += gap * (1 - Math.exp(-speed[key] * dt));
      }

      // Each card drifts on its own rhythm; the drift fades out as it lifts.
      const idle = 1 - state.lift;
      const beat = now / 1000 + index * 2.1;
      const bias = Math.min(0, TURN_RIGHT[model] - SWAY);
      const sway = (Math.sin(beat * 0.7) * SWAY + bias) * idle;

      group.quaternion.setFromAxisAngle(up, state.yaw + state.spin + sway);
      group.quaternion.premultiply(pitch.setFromAxisAngle(X, state.pitch));
      group.quaternion.premultiply(lean.setFromAxisAngle(Z, state.lift * LEAN));
      group.scale.setScalar(fit * (1 + (GROW - 1) * state.lift));
      group.position.y = (BLEED.top - BLEED.bottom) / -2 + RISE * state.lift + Math.sin(beat * 1.2) * FLOAT * idle;
      glint.position.set(cursor.x * width * 0.5, height * 0.4 - cursor.y * height * 0.5, 500);
      renderer.render(scene, camera);
      wake();
    }
    // Draws only while the card is on screen.
    function wake() {
      if (frame || disposed || !visible || !loaded) return;
      if (performance.now() - last > 100) last = performance.now();
      frame = requestAnimationFrame(render);
    }

    function resize() {
      width = holder!.clientWidth;
      height = holder!.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // At z = 0 one world unit is one CSS pixel.
      camera.position.z = height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      camera.updateProjectionMatrix();
      fit = Math.min(
        (width - BLEED.x * 2) * 0.86 / extent.x,
        (height - BLEED.top - BLEED.bottom) / extent.y,
      );
      wake();
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = card.getBoundingClientRect();
      cursor.x = THREE.MathUtils.clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1);
      cursor.y = THREE.MathUtils.clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1, 1);
      hovered = true;
      wake();
    };
    const leave = () => { hovered = false; wake(); };
    const focusIn = (event: FocusEvent) => {
      focused = (event.target as Element).matches(":focus-visible");
      wake();
    };
    const focusOut = () => { focused = false; wake(); };
    setTapped.current = (on) => { tapped = on; wake(); };

    card.addEventListener("pointerenter", move);
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerleave", leave);
    card.addEventListener("focusin", focusIn);
    card.addEventListener("focusout", focusOut);

    const sizes = new ResizeObserver(resize);
    sizes.observe(holder);
    const performer: Performer = {
      index,
      inView: false,
      perform(now) {
        if (hovered || focused || tapped) return;
        showUntil = now + SHOW_LENGTH;
        spinTarget += Math.PI * 2;
      },
    };
    show.cast.add(performer);
    const sight = new IntersectionObserver((entries) => {
      // Several changes can arrive together; only the newest one is current.
      const latest = entries[entries.length - 1];
      visible = latest.isIntersecting;
      performer.inView = latest.intersectionRatio >= 0.6;
      wake();
    }, { threshold: [0, 0.6] });
    sight.observe(holder);

    Promise.all(["front", "rear"].map((side) => loader.loadAsync(`/images/tape-3d/${model}-${side}.webp`)))
      .then((maps) => {
        textures.push(...maps);
        if (disposed) { maps.forEach((map) => map.dispose()); return; }
        maps.forEach((map, i) => {
          map.colorSpace = THREE.SRGBColorSpace;
          map.anisotropy = 8;
          meshes[i].material.emissiveMap = map;
          meshes[i].material.needsUpdate = true;
        });
        loaded = true;
        resize();
        renderer.render(scene, camera);
        render(performance.now());
        readyRef.current();
      })
      .catch(() => {}); // Images missing: the product photo stays in place.

    return () => {
      disposed = true;
      show.cast.delete(performer);
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      card.removeEventListener("pointerenter", move);
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", leave);
      card.removeEventListener("focusin", focusIn);
      card.removeEventListener("focusout", focusOut);
      setTapped.current = () => {};
      meshes.forEach((mesh) => { mesh.geometry.dispose(); mesh.material.dispose(); });
      textures.forEach((map) => map.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [model, index]);

  useEffect(() => { setTapped.current(active); }, [active]);

  return (
    <div
      ref={holderRef}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ left: -BLEED.x, right: -BLEED.x, top: -BLEED.top, bottom: -BLEED.bottom }}
    />
  );
}
