# COCOMO — Implementation Notes & Architecture

## 1. Stack & Project Structure

- **Framework:** React 19 + TypeScript (`strict: true`) + Vite 6 + Tailwind CSS v4
- **3D Engine:** Three.js (`three`) with procedural `BufferGeometry` snack pillow-pouch mesh (`src/three/pillowPouchGeometry.ts`) and synchronized single-scene controller (`src/three/CocomoScene.ts`)
- **Scroll Choreography:** GSAP `ScrollTrigger` (`src/hooks/useScrollChoreography.ts`) coupled with CSS `position: sticky` full-viewport stage (prevents React reconciliation DOM-reparenting issues and eliminates mobile scroll trapping)
- **Catalog Manifest:** Centralized verified data in `src/data/cocomoCatalog.ts`

---

## 2. Synchronized 3D Traveller & Motion Mapping

A single `CocomoScene` instance manages all six Cocomo packet rigs (`COCOMO_VARIANTS`) plus 34 pre-seeded spiral burst sprites (`PARTICLE_TEXTURES`). The **selected variant index (`activeIndex`)** remains one continuous 3D mesh from top to bottom:

| Section | Scroll Trigger Bounds | 3D Traveller Behaviour | Background / UI |
|---|---|---|---|
| **0. Intro** (`IntroCurtain.tsx`) | Optional 1.4s–1.9s splash | Preloads textures behind curtain | Skippable via button or `Esc`; bypassed automatically under `prefers-reduced-motion: reduce` |
| **1. Hero Arc** (`HeroSection.tsx`) | `heroExit: 0 -> 1` (`#experience` top to bottom) | Selected pack centered (`scale` responsive); remaining 5 packs positioned along curved 3D perspective arc (`sin(offset * 0.58) * arcRadius`). Supports click raycast, drag + flick inertia, touch swipe (`touch-action: pan-y`), keyboard arrows, and autoplay | `RadialStageBackdrop` executes expanding circular `clip-path` colour reveal on every flavour change |
| **2. Pinned Story** (`PinnedStorySection.tsx`) | `story: 0 -> 1` (`#inside`, `400vh` sticky track) | Non-selected packs sweep smoothly into depth during `heroExit`. Selected traveller occupies right desktop column (or upper center on mobile portrait) across 4 beats:<br>• **0.00–0.24**: Front 3/4 tilt<br>• **0.24–0.50**: Smooth 180° flip (`rotY -> π - 0.14`) revealing authentic photographed back (Triple Choc / Nutty Choc) or neutral crimped foil back<br>• **0.50–0.76**: Smooth 180° return flip (`rotY -> 2π - 0.24`)<br>• **0.76–1.00**: Center alignment ready for burst | 4 clickable beat progress indicators; verified ingredients & pack highlights |
| **3. Particle Passage** (`ParticlePassageSection.tsx`) | `passage: 0 -> 1` (`#passage`, `125vh`) | Traveller spins deterministically (`2π -> 4π`). 34 genuine Bisconni Sun biscuits & chocolate splash droplets erupt radially once (`smoothstep(0.06, 0.92)`), retracting cleanly on reverse scroll | Headline & verified core ingredient tags fade cleanly around the spinning packet |
| **4. Product Card Landing** (`ShopSection.tsx`) | `landing: 0 -> 1` (`#products`) | Reads `selectedCardSlotRef.getBoundingClientRect()` each frame, projects center & height into Three.js world space (`fov = 38°`), and docks traveller upright (`rotY = 4π`, zero wrap discontinuity) directly onto the selected card pedestal with hover tilt response | Selected card hides its fallback 2D `<img>` while WebGL is active so there is zero double-vision; non-selected cards feature CSS 3D hover tilt & `Facts` modal |
| **5. 3-Pack Builder** (`BundleBuilderSection.tsx`) | `#build-a-pack` | Once docked card scrolls cleanly past top edge (`bottom < -60px`), off-screen 3D meshes pause rendering for efficiency | Interactive 3-slot mixer (any 3 verified SKUs), live count, remove, clear, Ready badge, and `FlyToCartLayer` pulse into the Navbar Demo Bag |

---

## 3. Packet Geometry & Reverse Integrity

- `createPillowPouchGeometries(aspectRatio, height, isStandUpPouch)` constructs a `32 × 44` subdivided front & back pillow surface from each SKU's real image aspect ratio (`0.668` for Triple Chocolate stand-up zip pouch, `0.762` for Bisconni classic packs, `0.889` for Nutty Choc).
- **Top & bottom heat-seals** collapse to foil thickness (`0.011`) with horizontal crimp ribbing; center belly puffs smoothly along cosine-bell curves; planar UVs prevent branding distortion, and `alphaTest: 0.35` preserves serrated wrapper teeth and Triple Chocolate's transparent die-cut hang hole.
- **Un-mirrored back UVs (`1 - u`):** Back photography reads accurately left-to-right when flipped `180°`.
- **Front-only variants:** `createNeutralFoilBackTexture()` samples the official wrapper's exact mirrored alpha silhouette and fills it with brushed pack-matched metallic foil shading—zero fabricated barcodes or nutrition labels.

---

## 4. Fallbacks, Accessibility & Performance

- **WebGL failure / context loss:** `CocomoCanvas` catches initialization errors and `webglcontextlost`, falling back cleanly to 2D crisp WebP product imagery across Hero, Story flip, Passage, and Shop.
- **Reduced Motion:** Honors `prefers-reduced-motion: reduce` and provides a live `Motion: Full / Calm` toggle in the Navbar.
- **Performance:** Caps `devicePixelRatio` (`<= 1.75` mobile, `<= 2` desktop), pauses `requestAnimationFrame` when tab is hidden (`visibilitychange`) or docked card is scrolled off-screen, and splits `three` and `gsap` into manual Vite chunks.

---

## 5. Run, Build & Deploy

```bash
npm install
npm run dev       # Local Vite dev server
npm run build     # TypeScript check + production bundle into dist/
npm run preview   # Preview built bundle locally
```

- **Hosting:** Static SPA build (`dist/`) ready for zero-config deployment on Vercel (`npx vercel --prod`).
- **Attribution:** Navbar (`A DigiFormation Experience`) and Footer (`Made by DigiFormation`) link directly to `https://www.digiformation.co.uk` with clear non-official concept disclaimer.
