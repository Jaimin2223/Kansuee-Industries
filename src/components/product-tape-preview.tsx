"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import rollData from "@/data/tape-rolls.json";
import { buildRoll } from "./build-roll";
import { buildStrip, type StripLook } from "./tape-strip";

export type TapeModel = keyof typeof rollData;

const TAPE: Record<TapeModel, StripLook & { direction: 1 | -1; shift: number; turnRight: number; specular: string; shininess: number }> = {
  packing: { direction: 1, shift: 26, colour: "#bd8c50", edge: "#9a6d37", sheen: 0.28, seam: true, turnRight: 0.05, specular: "#8a8378", shininess: 45 },
  masking: { direction: 1, shift: 22, colour: "#e9e2cb", edge: "#cfc6a8", sheen: 0.16, turnRight: 0.45, specular: "#2b2822", shininess: 8 },
  blue: { direction: -1, shift: 12, colour: "#2f4fe0", edge: "#1a2fa8", sheen: 0.3, turnRight: 0.45, specular: "#8fa4ff", shininess: 60 },
};
const DESKTOP = { rise: 30, grow: 1.25, lean: 0.16, overhang: 30 };
const PHONE = { rise: 8, grow: 1.06, lean: 0.08, overhang: 6 };
const BLEED = { x: 70, top: 85, bottom: 55 };
const FOV = 24;

export default function ProductTapePreview({ model, active, inPlace = false, onVisibleChange }: {
  model: TapeModel;
  active: boolean;
  /** For rolls that already fill their card: barely lift or grow. */
  inPlace?: boolean;
  onVisibleChange: (visible: boolean) => void;
}) {
  const holderRef = useRef<HTMLSpanElement>(null);
  const setTapped = useRef<(value: boolean) => void>(() => {});

  useEffect(() => {
    const holder = holderRef.current;
    const card = holder?.closest("article");
    if (!holder || !card) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // The existing image handles previews when WebGL isn't available.
    }
    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;visibility:hidden";
    holder.append(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 10000);
    const glint = new THREE.PointLight("#ffffff", 1.5, 0, 0);
    const group = new THREE.Group();
    scene.add(glint, group);

    const { size, rolls } = rollData[model];
    const built = rolls.map((roll) => buildRoll(roll, size));
    const rear = built[1];
    const up = rear.axis;
    const { direction, shift, turnRight, specular, shininess, ...look } = TAPE[model];
    const bounds = new THREE.Box3();
    const meshes = built.map(({ geometry, centre }) => {
      const mesh = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({
        color: "#000000", emissive: "#ffffff", side: THREE.DoubleSide, specular, shininess,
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

    const strip = buildStrip(look, rear.length, direction);
    const facing = new THREE.Vector3(1, 0, 0).cross(up).normalize();
    const flat = new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), up, facing),
    );
    scene.add(strip.mesh);

    const lean = new THREE.Quaternion();
    const pitch = new THREE.Quaternion();
    const xAxis = new THREE.Vector3(1, 0, 0);
    const zAxis = new THREE.Vector3(0, 0, 1);
    const root = new THREE.Vector3();
    const centre = new THREE.Vector3();
    const cursor = { x: 0, y: 0 };
    const state = { lift: 0, yaw: 0, pitch: 0, tape: 0 };
    const speed = { lift: 7, yaw: 7, pitch: 7, tape: 3.6 };
    let hovered = matchMedia("(hover: hover)").matches && card.matches(":hover");
    let tapped = false;
    let visible = false;
    let presenting = false;
    let loaded = false;
    let disposed = false;
    let frame = 0;
    let last = 0;
    let width = 0;
    let height = 0;
    let fit = 1;
    let feel = DESKTOP;
    const textures: THREE.Texture[] = [];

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
      const engaged = hovered || tapped || !!card!.querySelector(":focus-visible");
      const goal = {
        lift: engaged ? 1 : 0,
        yaw: hovered ? cursor.x * (cursor.x < 0 ? 0.5 : turnRight) : 0,
        pitch: hovered ? cursor.y * 0.3 : 0,
        tape: engaged ? 1 : 0,
      };
      let moving = false;
      for (const key of ["lift", "yaw", "pitch", "tape"] as const) {
        const gap = goal[key] - state[key];
        if (Math.abs(gap) < 0.006) state[key] = goal[key];
        else {
          state[key] += gap * (1 - Math.exp(-speed[key] * dt));
          moving = true;
        }
      }

      if (!engaged && !moving) {
        present(false);
        return;
      }

      group.quaternion.setFromAxisAngle(up, state.yaw);
      group.quaternion.premultiply(pitch.setFromAxisAngle(xAxis, state.pitch));
      group.quaternion.premultiply(lean.setFromAxisAngle(zAxis, state.lift * feel.lean * direction));
      group.scale.setScalar(fit * (1 + (feel.grow - 1) * state.lift));
      group.position.x = -direction * shift * state.lift;
      group.position.y = (BLEED.bottom - BLEED.top) / 2 + feel.rise * state.lift;
      meshes[1].quaternion.setFromAxisAngle(up, -direction * state.tape * Math.PI * 2);

      group.updateMatrixWorld(true);
      strip.mesh.quaternion.copy(lean).multiply(pitch).multiply(flat);
      strip.mesh.scale.copy(group.scale);
      root.copy(facing).applyQuaternion(pitch).applyQuaternion(lean).multiplyScalar(-rear.radius * group.scale.x);
      root.add(meshes[1].getWorldPosition(centre));
      strip.mesh.position.copy(root);
      const edge = card!.clientWidth / 2 + feel.overhang;
      const reach = Math.max(0, edge - root.x * direction) / group.scale.x / Math.cos(state.lift * feel.lean);
      strip.update(reach * state.tape, 1 - state.tape);

      glint.position.set(cursor.x * width * 0.5, height * 0.4 - cursor.y * height * 0.5, 500);
      renderer.render(scene, camera);
      present(true);
      if (moving) wake();
    }

    function wake() {
      if (frame || disposed || !visible || !loaded || !width || !height) return;
      if (performance.now() - last > 60) last = performance.now();
      frame = requestAnimationFrame(render);
    }

    function resize() {
      width = holder!.clientWidth;
      height = holder!.clientHeight;
      feel = window.innerWidth < 640 ? PHONE : DESKTOP;
      if (inPlace) feel = { ...feel, rise: 0, grow: 1.06 };
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      camera.updateProjectionMatrix();
      fit = Math.min((width - BLEED.x * 2) * 0.86 / extent.x, (height - BLEED.top - BLEED.bottom) / extent.y);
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
    const fallback = () => {
      loaded = false;
      cancelAnimationFrame(frame);
      frame = 0;
      present(false);
    };
    setTapped.current = (value) => { tapped = value; wake(); };
    card.addEventListener("pointerenter", move);
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerleave", leave);
    card.addEventListener("focusin", wake);
    card.addEventListener("focusout", wake);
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

    const loader = new THREE.TextureLoader();
    void Promise.allSettled(["front", "rear"].map((side) =>
      loader.loadAsync(`/images/tape-3d/${model}-${side}.webp`)
    )).then((maps) => {
      for (const map of maps) {
        if (map.status !== "fulfilled") continue;
        if (disposed) map.value.dispose();
        else textures.push(map.value);
      }
      if (disposed || textures.length !== 2) return;
      textures.forEach((texture, index) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        meshes[index].material.emissiveMap = texture;
        meshes[index].material.needsUpdate = true;
      });
      loaded = true;
      resize();
    });

    return () => {
      disposed = true;
      present(false);
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      card.removeEventListener("pointerenter", move);
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", leave);
      card.removeEventListener("focusin", wake);
      card.removeEventListener("focusout", wake);
      canvas.removeEventListener("webglcontextlost", fallback);
      setTapped.current = () => {};
      meshes.forEach((mesh) => { mesh.geometry.dispose(); mesh.material.dispose(); });
      strip.dispose();
      textures.forEach((map) => map.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [model, inPlace, onVisibleChange]);

  useEffect(() => { setTapped.current(active); }, [active, model]);

  return (
    <span
      ref={holderRef}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ left: -BLEED.x, right: -BLEED.x, top: -BLEED.top, bottom: -BLEED.bottom }}
    />
  );
}
