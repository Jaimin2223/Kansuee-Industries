"use client";

import { useEffect, useRef } from "react";

// A lightweight, decorative model of a roll of adhesive tape.
export function TapeScene({ variant = "hero" }: { variant?: "hero" | "section" }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let cleanup: (() => void) | undefined;

    import("three").then(THREE => {
      if (disposed || reduced.matches) return;
      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
      } catch { return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setClearColor(0x000000, 0);
      element.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
      camera.position.z = 6;
      const group = new THREE.Group();
      scene.add(group);
      const profile = [new THREE.Vector2(0.65, -0.26), new THREE.Vector2(1, -0.26), new THREE.Vector2(1, 0.26), new THREE.Vector2(0.65, 0.26), new THREE.Vector2(0.65, -0.26)];
      const geometry = new THREE.LatheGeometry(profile, 80);
      const material = new THREE.MeshStandardMaterial({ color: 0xbbd701, metalness: 0.55, roughness: 0.28 });
      const roll = new THREE.Mesh(geometry, material);
      roll.rotation.x = Math.PI / 2;
      group.add(roll);
      const rimGeometry = new THREE.TorusGeometry(0.66, 0.018, 8, 80);
      const rimMaterial = new THREE.MeshStandardMaterial({ color: 0xffe48a, metalness: 0.7, roughness: 0.22 });
      const rim = new THREE.Mesh(rimGeometry, rimMaterial);
      rim.position.z = 0.26;
      group.add(rim);
      scene.add(new THREE.AmbientLight(0xffffff, 1.8));
      const light = new THREE.DirectionalLight(0xfff2ca, 3);
      light.position.set(3, 4, 5);
      scene.add(light);
      const fill = new THREE.DirectionalLight(0x36e6a0, 1.5);
      fill.position.set(-4, -1, 2);
      scene.add(fill);

      let frame = 0;
      let visible = false;
      let pointerX = 0;
      let pointerY = 0;
      const resize = () => {
        const { width, height } = element.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };
      const observer = new ResizeObserver(resize);
      observer.observe(element);
      resize();
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        pointerX = (event.clientX / window.innerWidth - 0.5) * 0.7;
        pointerY = (event.clientY / window.innerHeight - 0.5) * 0.5;
      };
      const draw = (time: number) => {
        if (!visible || document.hidden || reduced.matches) { frame = 0; return; }
        group.rotation.y += (0.75 + Math.sin(time * 0.0005) * 0.22 + pointerX - group.rotation.y) * 0.06;
        group.rotation.x += (0.35 + pointerY - group.rotation.x) * 0.06;
        group.rotation.z = Math.sin(time * 0.0004) * 0.15 - 0.35;
        group.position.y = Math.sin(time * 0.001) * 0.1;
        renderer.render(scene, camera);
        frame = requestAnimationFrame(draw);
      };
      const resume = () => { if (visible && !frame && !document.hidden && !reduced.matches) frame = requestAnimationFrame(draw); };
      const intersection = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        if (visible) resume();
        else { cancelAnimationFrame(frame); frame = 0; }
      });
      intersection.observe(element);
      window.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("visibilitychange", resume);
      cleanup = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        intersection.disconnect();
        window.removeEventListener("pointermove", move);
        document.removeEventListener("visibilitychange", resume);
        geometry.dispose(); material.dispose(); rimGeometry.dispose(); rimMaterial.dispose();
        renderer.dispose(); renderer.domElement.remove();
      };
    }).catch(() => { /* Keep the page usable when WebGL is unavailable. */ });
    return () => { disposed = true; cleanup?.(); };
  }, []);

  return <div ref={host} aria-hidden="true" className={`pointer-events-none absolute overflow-hidden ${variant === "hero" ? "bottom-[8%] right-[3%] hidden h-[220px] w-[220px] opacity-55 lg:block xl:h-[290px] xl:w-[290px]" : "right-0 top-0 hidden h-[130px] w-[130px] opacity-60 lg:block"}`} />;
}
