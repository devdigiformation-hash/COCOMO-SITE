# COCOMO — Verification & Test Report

**Build Command:** `tsc -b && vite build` (Vite v6.4.6, 0 errors)  
**Test Date:** 2026-12-02  
**Test Environment:** Headless Chromium (Playwright) with WebGL enabled (`ANGLE / SwiftShader`) serving the production `dist/` bundle over local HTTP.  
**Result:** **30 / 30 automated assertions passed**, **0 console errors**, **0 uncaught page errors**, **0 failed HTTP requests**, **0 broken `<img>` tags**.

---

## 1. Functionality & Authenticity Checks

| Check | Outcome | Observed Evidence |
|---|---|---|
| **WebGL 3D Scene & Curved Arc Carousel** | PASS | Canvas mounted cleanly at full viewport (`1440×900`); all 6 verified Bisconni Cocomo packs arranged along 3D perspective arc (`Triple Chocolate`, `Double Chocolate`, `Nutty Choc`, `Milk`, `Strawberry`, `Orange`). |
| **Carousel Controls (Buttons, Keys, Drag, Autoplay)** | PASS | `Auto` pause toggle switches cleanly to `Paused`; `Next` advances `Triple Chocolate` → `Double Chocolate`; `ArrowRight` advances to `Nutty Choc`; horizontal pointer drag switches variant cleanly; `ArrowLeft` steps back deterministically; radial background colour reveal animates smoothly across transitions. |
| **Pinned 4-Step Story & 180° Flips** | PASS | Scrolling into `#inside` (`400vh` sticky stage) cleanly transitions to Beat 01 and executes smooth `180°` flip on Beat 02 revealing the authentic photographed Triple Chocolate back (`20 Years of Friendship! #MujheBhiDo`); front-only archival variants display neutral pack-matched crimped foil backs with zero invented nutrition panels. |
| **One-Time Biscuit & Chocolate Particle Burst** | PASS | Scrolling through `#passage` rotates the active 3D packet through a single deterministic outward radial burst of authentic Bisconni stamped Sun biscuits (`biscuit-1..5.webp`) and chocolate droplets (`choc-drop-1..3.webp`), staying cleanly framed below the sticky navbar. |
| **Exact Product Card Landing** | PASS | Selected 3D traveller aligns pixel-for-pixel inside `[data-traveller-slot="triple-chocolate"]` in `#products` (`3D Traveller Docked`), while the card's fallback 2D image stays hidden so there is zero double-vision. |
| **Reverse Scroll Continuity** | PASS | Scrolling back from `#products` → `#inside` Step 02 → `#experience` top cleanly retraces the particle retraction, reverse flip, and Hero restoration with zero jumps or clipping. |
| **Facts Modal, Demo Bag & 3-Pack Builder** | PASS | `Facts` modal displays verified `509.2 Kcal / 100g` nutrition table and authentic back preview toggle; Shop `Add to Demo Bag` increments bag count; 3-Pack Builder verifies add, remove (`2 / 3`), clear (`0 / 3`), `Bundle Ready` badge, exact verified subtotal (`Rs. 120 PKR` for `50 + 50 + 20`), and honest `Demo Showcase Notice` (`no real order was placed`). |
| **DigiFormation Attribution** | PASS | `A DigiFormation Experience` in Navbar and `Made by DigiFormation` (`https://www.digiformation.co.uk`) in Footer present and verified. |

---

## 2. Responsive Breakpoint Audit

All six required viewports were tested on the production bundle and confirmed **0 px horizontal overflow** (`document.documentElement.scrollWidth - window.innerWidth === 0`):

| Breakpoint | Viewport | Horizontal Overflow | Verified Screenshots |
|---|---|---|---|
| **Desktop FHD** | `1920 × 1080` | `0px` | [1920x1080_hero.webp](docs/screenshots/1920x1080_hero.webp) |
| **Desktop Standard** | `1440 × 900` | `0px` | [desktop_hero_triple.webp](docs/screenshots/desktop_hero_triple.webp), [desktop_hero_double.webp](docs/screenshots/desktop_hero_double.webp), [desktop_story_beat2_flip.webp](docs/screenshots/desktop_story_beat2_flip.webp), [desktop_particle_burst.webp](docs/screenshots/desktop_particle_burst.webp), [desktop_shop_docked.webp](docs/screenshots/desktop_shop_docked.webp), [desktop_builder.webp](docs/screenshots/desktop_builder.webp), [desktop_cart_drawer.webp](docs/screenshots/desktop_cart_drawer.webp) |
| **Tablet Portrait** | `768 × 1024` | `0px` | [768x1024_hero.webp](docs/screenshots/768x1024_hero.webp) |
| **Mobile Portrait** | `390 × 844` | `0px` | [390x844_hero.webp](docs/screenshots/390x844_hero.webp), [390x844_story.webp](docs/screenshots/390x844_story.webp) |
| **Compact Mobile** | `320 × 700` | `0px` | [320x700_hero.webp](docs/screenshots/320x700_hero.webp) |
| **Mobile Landscape** | `844 × 390` | `0px` | [844x390_landscape_hero.webp](docs/screenshots/844x390_landscape_hero.webp) |

---

## 3. Defects Caught & Resolved During Verification

1. **External Font Socket Stall:** Removed external Google Fonts CDN `<link>` requests and self-hosted `@fontsource/fredoka` and `@fontsource/plus-jakarta-sans` locally inside Vite chunks, eliminating `net::ERR_SOCKET_NOT_CONNECTED` console errors and cutting initial load latency.
2. **Particle Passage Framing:** Refactored `#passage` to use a `sticky top-0` `100svh` layout inside `145vh` and lowered the spinning packet `Y` offset so `"CRUNCH. CREAM. COCOMO."` stays completely clear above the 3D burst.
3. **90° Side-Seam Sealing:** Adjusted `pillowPouchGeometry.ts` perimeter pinch (`edgeSealX` / `edgeSealY`) so front and back shells close cleanly at `90°` edge-on views on mobile and desktop flips.
4. **Tablet & Mobile Landscape Header Spacing:** Adjusted responsive nav thresholds (`xl:inline-flex` for navbar attribution pill, `lg:inline` for Motion toggle label, `whitespace-nowrap` on nav links) so `768×1024` and `844×390` headers remain single-row with clean spacing and zero overlap.

---

## 4. Production Bundle Metrics

- `dist/index.html`: `1.35 kB` (gzip `0.68 kB`)
- `dist/assets/index-*.css`: `49.06 kB` (gzip `8.51 kB`)
- `dist/assets/gsap-*.js`: `70.90 kB` (gzip `27.95 kB`)
- `dist/assets/index-*.js`: `359.46 kB` (gzip `113.90 kB`)
- `dist/assets/three-*.js`: `479.85 kB` (gzip `119.97 kB`)
- Local `.webp` textures & self-hosted `.woff2`/`.woff` fonts bundled cleanly with zero external network runtime dependencies.
