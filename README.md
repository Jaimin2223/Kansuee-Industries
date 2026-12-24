# Kansuee Industries Website

A responsive Next.js implementation of the Kansuee Industries Figma homepage, built with React, TypeScript, Tailwind CSS, Motion, and locally served design assets.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production checks

```bash
npm run lint
npm run build
```

## Design assets

All image paths are centralized in `src/data/site-assets.ts`, so artwork can be replaced without searching through components.

Original product artwork exported from the Figma component library lives in `public/assets/figma`:

- `hardware-tapes.png`
- `stationery-products.png`

The remaining reference artwork recovered from the supplied PDF lives in `public/images`:

- `hero-factory.png` - hero and mission/vision background
- `about-tapes.png`, `about-factory.png`, `about-stationery.png` - company introduction
- `world-map.png` - global reach visual
- `tapes-showcase.png` - testimonial product visual
- `faq-factory.png` - FAQ image
- `logo-placeholder.png` - current logo placeholder

The homepage implementation is organized in `src/components/home-page.tsx`, with global design tokens and responsive foundations in `src/app/globals.css`. Manrope and Playfair Display are loaded through `next/font` and self-hosted in the production build.
