<div align="center">

# OCEAN DYNASTY BALI
### A Premium Digital Dining Experience

An independent luxury restaurant website redesign concept inspired by live-tank Cantonese seafood gastronomy, contemporary Asian hospitality, and tactile editorial storytelling.

![Status](https://img.shields.io/badge/status-independent_concept-A98B61?style=flat-square&labelColor=101D1C)
![Type](https://img.shields.io/badge/type-frontend_portfolio-193B36?style=flat-square&labelColor=101D1C)
![React](https://img.shields.io/badge/React-19-D9CFB9?style=flat-square&logo=react&logoColor=101D1C&labelColor=101D1C)
![TypeScript](https://img.shields.io/badge/TypeScript-7-D9CFB9?style=flat-square&logo=typescript&logoColor=101D1C&labelColor=101D1C)
![Vite](https://img.shields.io/badge/Vite-8-D9CFB9?style=flat-square&logo=vite&logoColor=101D1C&labelColor=101D1C)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-D9CFB9?style=flat-square&logo=tailwindcss&logoColor=101D1C&labelColor=101D1C)

<br />

> **Disclaimer:** This is an **unofficial, independent redesign concept** created solely for portfolio demonstration and educational purposes. It is not affiliated with, endorsed by, or maintained by Ocean Dynasty Bali.

</div>

---

## Visual Preview

The repository includes local high-resolution photography and photorealistic 2D Food Studio assets. Full rendered viewport screenshots (desktop and mobile captures) have not been committed yet; the gallery below previews the real local art-directed assets powering each section.

| Homepage Hero — Signature Lobster | House Philosophy — Tea & Stone Craft |
| :---: | :---: |
| ![Caramelized butter pearl lobster hero composition](src/assets/images/hero_slide_lobster_1798206637555.jpg) | ![Cast-iron teapot pouring oolong tea on dark jade basalt](src/assets/images/philosophy_tea_craft_1798208218142.jpg) |
| *Automatic 5-slide widescreen hero showcase* | *Atmospheric hospitality craft strip* |

| Signature Selection — Lead Dish | Private Dining Collection |
| :---: | :---: |
| ![Caramelized butter pearl lobster dish photography](src/assets/images/dish_butter_lobster_1798202498788.jpg) | ![Luxury Cantonese private dining suite interior](src/assets/images/private_dining_collection_1798206977090.jpg) |
| *Asymmetrical editorial spread + tasting-menu ledger* | *Gallery-framed 58/42 two-column showcase* |

| Interactive Food Studio — Pearl Lobster | Closing Reservation Banner |
| :---: | :---: |
| ![Overhead Pearl Lobster Food Studio composition](public/images/food-studio/previews/pearl-lobster-complete.jpg) | ![Candlelit evening table prepared for service](src/assets/images/closing_evening_table_1798208217798.jpg) |
| *Layered 2D photography + tactile garnish engine* | *Full-bleed evening dining invitation* |

<details>
<summary><strong>Recommended Future Screenshot Captures</strong> (not yet added to the repo)</summary>
<br />

When live rendered captures are ready, adding the following files under a `docs/screenshots/` folder will complete the portfolio preview:

- `Homepage Hero` — full `1440px` desktop capture showing navigation overlay and automatic slideshow pacing.
- `Signature Selection` — asymmetrical lead-dish row and companion `4:3` duo.
- `House Philosophy` — manifesto copy paired with the `16:9` tea craft frame and three culinary pillars.
- `Private Dining` — bronze-framed dining suite and room capacity ledger.
- `Food Studio` — active garnish placement and sprinkle scatter modes over the Pearl Lobster canvas.
- `Mobile Experience` — `390px` / `360px` stacked layout, mobile navigation overlay, and wrapped filter tabs.

</details>

---

## Project Overview

**Ocean Dynasty Bali** is a live-tank seafood and Cantonese dining restaurant in Kuta, Bali. This repository (`ocean-bali`) reimagines its digital presence as a restrained, cinema-grade hospitality experience built around dark lacquer surfaces, deep jade shadows, antique bronze accents, and genuine photographic storytelling.

- **Purpose:** Demonstrate senior frontend architecture, editorial art direction, custom motion choreography, and tactile client-side interaction without heavy external animation or 3D frameworks.
- **Intended Audience:** Recruiters, engineering leads, design directors, and hospitality clients evaluating UI/UX craft and React/TypeScript execution.
- **Design Philosophy:** *Luxury Cinematic Motion × Contemporary Asian Fine Dining × Editorial Storytelling.* Photography and typography always lead; motion remains slow, composed, and purposeful.

---

## Key Features

### Implemented

| Feature | Status | Description |
| :--- | :---: | :--- |
| **Cinematic Hero Slideshow** | Implemented | Full-screen automatic 5-slide visual story (`7s` cycle) covering signature lobster, main dining room, Cantonese seafood banquet, master chef plating, and private dining sanctuary. Features smooth crossfade, alternating Ken Burns drift, dark ink-and-jade scrims, non-interactive `01`–`05` progress strip, tab-visibility pausing, and `prefers-reduced-motion` support. |
| **Editorial Restaurant Homepage** | Implemented | Alternating lacquer, espresso, and deep-jade surface bands linking the hero, responsive 4-column details strip, House Philosophy with wide `16:9` craft photography, Signature Selection, Food Studio, Private Dining, candlelit closing banner, and footer. |
| **Signature Seafood Showcase** | Implemented | Category filter tabs (`All Signatures`, `Live Seafood`, `Roast & Classics`, `Starters & Soups`) with a sliding active brass indicator that tracks wrapped rows accurately on narrow screens. Renders a balanced asymmetrical spread (lead feature row + `4:3` companion duo) above a two-column tasting-menu ledger. |
| **House Philosophy** | Implemented | Editorial manifesto paired with a dedicated `16:9` oolong tea and basalt stone craft photograph plus three numbered culinary pillars (`Live Tank Selection`, `Cantonese Technique`, `TWG Tea & Cocktail Bar`). |
| **Private Dining Section** | Implemented | Gallery-framed luxury private dining room photograph (`03 / PRIVATE DINING`, bronze border, caption, mask/scale entrance reveal, and graceful fallback) paired with preserved suite details (`Main Dining Room`, `Private Dining Suites`, `Sangjit & Ceremonies`) and inquiry trigger. |
| **Interactive 2D Food Studio** | Implemented | Photorealistic layered 2D food composition system replacing procedural 3D models. Supports Mode 1 (complete plated photography) for all three signature dishes and Mode 2 (separate plate + transparent food cutout + alpha-mask pixel sampling) for **Pearl Lobster**. Includes Pointer Events ingredient pickup, drag/resize/rotate/reorder controls, **Place Piece** and **Sprinkle / Scatter** brushes, 44 extracted transparent PNG particle sprites, deterministic seeded strokes, multi-polygon food-surface contour masks, and `localStorage` persistence (`odb_food_studio_v3`). |
| **Responsive Navigation** | Implemented | Fixed single-row header with scroll-aware backdrop blur, editorial hairline underline sweeps, skip-to-content link, and full-screen mobile navigation overlay with `Escape` key handling and scroll lock. |
| **Reservation Inquiry Drawer** | Implemented | Slide-over drawer supporting dining setting selection, guest stepper (1–12 / 1–24), date/time slots, optional attached Food Studio dish specification, validation, local reference code generation (`ODB-XXXX`), copy-to-clipboard summary, and `localStorage` persistence (`odb_reservation_v1`). |
| **Motion & Micro-Interactions** | Implemented | Custom CSS token system (`--ease-silk`, `--ease-curtain`, `--ease-tactile`), reusable `Reveal` component with hardened `useRevealOnce` viewport detection, subtle desktop hero parallax (`useSubtleParallax`), and full `prefers-reduced-motion` fallbacks. |

### Conceptual / Staged (Not Yet Connected to Live Services)

- **Reservation Submissions:** Stored locally in the browser (`localStorage`) for demonstration only — no backend booking engine or email dispatch is connected.
- **Mode 2 Layered Food Studio Cutouts:** Verified and active for **Pearl Lobster** (`brass-coupe-plate.png` + `pearl-lobster.png`). Overhead cutouts for **Steamed Tiger Grouper**, **Singapore Chili Papuan Crab**, and optional transparent sauce overlays are documented as pending in [`public/images/food-studio/ASSET_MANIFEST.md`](public/images/food-studio/ASSET_MANIFEST.md).
- **Market Pricing:** Displayed qualitatively (`Market price · per 100g`) rather than synced to a live POS feed.

---

## Technology Stack

Verified directly against `package.json` and `src/` imports.

| Category | Technology | Notes |
| :--- | :--- | :--- |
| **Framework** | React `19.0.1` | SPA with functional components and custom hooks |
| **Language** | TypeScript `7.0.2` | Strict type-checking via `tsc --noEmit` (`npm run lint`) |
| **Build Tool** | Vite `8.3.0` | Includes custom build plugin copying `src/assets/` to `dist/src/assets/` |
| **Styling** | Tailwind CSS `4.3.3` | `@tailwindcss/vite` plugin, `@theme` design tokens, native CSS utilities |
| **Animation** | Native CSS + Web APIs | Keyframes, transitions, `IntersectionObserver`, `ResizeObserver` — no Framer Motion or GSAP |
| **Interactive Graphics** | Photorealistic 2D PNG + Canvas 2D | Layered transparent PNG composition, Pointer Events, offscreen Canvas alpha-mask sampling. No Three.js or WebGL packages are installed |
| **UI Icons** | `lucide-react` `0.546.0` | Crisp minimal stroke icons for interactive affordances |
| **Development Tools** | `tsx` `4.21.0`, `autoprefixer` `10.4.21`, `esbuild` `0.25.0`, Bun (`bun.lock`) | Fast TypeScript scripting and production bundling |

> **Note on unused template dependencies:** `package.json` currently retains `@google/genai`, `dotenv`, and `express` from the starter workspace template, but **none of them are imported or executed in `src/`**. The live application runs entirely client-side.

---

## Design System

All design tokens are defined in [`src/index.css`](src/index.css) and loaded with Google Fonts in [`index.html`](index.html).

### Color Palette

| Token | Swatch | Hex | Usage |
| :--- | :---: | :---: | :--- |
| **Ink** (`--color-hero-ink`) | ![#101D1C](https://img.shields.io/badge/-%20-101D1C?style=flat-square) | `#101D1C` | Hero backdrop, closing reservation canvas, atmospheric scrims |
| **Deep Jade** (`--color-hero-jade`) | ![#193B36](https://img.shields.io/badge/-%20-193B36?style=flat-square) | `#193B36` | Radial vignette depth, fallback architectural cards |
| **Warm Ivory** (`--color-hero-ivory`) | ![#D9CFB9](https://img.shields.io/badge/-%20-D9CFB9?style=flat-square) | `#D9CFB9` | Hero body copy, quiet hairlines, secondary metadata |
| **Antique Bronze** (`--color-hero-bronze`) | ![#A98B61](https://img.shields.io/badge/-%20-A98B61?style=flat-square) | `#A98B61` | Primary CTAs, editorial dividers, slide progress bars, section indices |
| **Cinnabar** (`--color-hero-cinnabar`) | ![#A64B37](https://img.shields.io/badge/-%20-A64B37?style=flat-square) | `#A64B37` | Accent palette token defined in `@theme` |

Supporting dark lacquer surface tokens: **Canvas** `#0E0C0B`, **Surface** `#161311`, **Elevated Surface** `#1F1B18`, **Brass** `#C6A25F`, **Ivory** `#F3ECE1`, **Sand** `#A89B8B`, **Sand Dim** `#968A7A` (tuned to `5.47:1`–`5.77:1` WCAG AA contrast), and **Jade** `#5C7C70`.

### Typography

All three families are loaded via Google Fonts in `index.html` and mapped in `src/index.css`:

| Role | Family | Loaded Weights | Applied To |
| :--- | :--- | :--- | :--- |
| **Display** (`--font-display`) | `Cormorant Garamond` | `400`, `500`, `600`, `400 italic` | Brand wordmark, hero titles, section headings, dish names |
| **Body** (`--font-sans`) | `Manrope` | `400`, `500`, `600` | Editorial prose, navigation, buttons, form controls |
| **Metadata** (`--font-mono`) | `DM Mono` | `400`, `500` | Section indices, slide counters (`01`–`05`), capacities, contact metadata, tabular numerals |

### Motion Tokens

- **Easing curves:** `--ease-silk` `cubic-bezier(0.22, 1, 0.36, 1)`, `--ease-curtain` `cubic-bezier(0.65, 0, 0.35, 1)`, `--ease-tactile` `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- **Compositor-only discipline:** Animations target `transform`, `opacity`, and `clip-path`, respecting `prefers-reduced-motion: reduce` globally.

---

## Project Structure

```text
ocean-bali/
├── index.html                                 # Document metadata & Google Fonts (Cormorant Garamond, Manrope, DM Mono)
├── metadata.json                              # App name and description
├── package.json                               # Dependencies and npm/bun scripts
├── bun.lock                                   # Verified lockfile (Bun)
├── tsconfig.json                              # TypeScript configuration
├── vite.config.ts                             # Vite config + asset copy plugin for dist/src/assets/
├── .env.example                               # Starter template env vars (not required for current client-only app)
├── public/
│   └── images/
│       └── food-studio/
│           ├── ASSET_MANIFEST.md              # Inventory of ready vs. pending Food Studio assets
│           ├── dishes/                        # Transparent main dish cutout (pearl-lobster.png)
│           ├── plates/                        # Transparent plate PNG (brass-coupe-plate.png)
│           ├── previews/                      # Overhead tabletop & complete plated Pearl Lobster photos
│           ├── toppings/                      # 8 ingredient PNG cutouts & seasoning swatches
│           ├── particles/                     # 44 extracted seasoning & garnish sprite PNGs
│           └── sauces/                        # Reserved directory for future transparent sauce layers
└── src/
    ├── main.tsx                               # React entry point
    ├── App.tsx                                # Homepage composition & localStorage state orchestration
    ├── index.css                              # Tailwind v4 @theme tokens, typography, motion & reduced-motion rules
    ├── assets/
    │   └── images/                            # 19 local high-resolution JPG editorial & ingredient sheets
    ├── components/
    │   ├── Header.tsx                         # Fixed 3-zone header & accessible mobile overlay
    │   ├── HeroSlideshow.tsx                  # Automatic 5-slide cinematic hero showcase
    │   ├── MenuShowcase.tsx                   # Filterable Signature Selection spread & tasting ledger
    │   ├── FoodStudio.tsx                     # Interactive 2D layered food composition studio
    │   ├── PrivateDiningSection.tsx           # Bronze-framed 58/42 Private Dining editorial section
    │   ├── ClosingReservation.tsx             # Full-bleed candlelit closing reservation banner
    │   ├── ReservationDrawer.tsx              # Slide-over local reservation request drawer
    │   ├── EditorialImage.tsx                 # Resilient eager-loaded image frame with reveal mask & fallback
    │   ├── Footer.tsx                         # Structured footer with verified contact details
    │   └── motion/
    │       └── Reveal.tsx                     # Reusable IntersectionObserver scroll-reveal wrapper
    ├── data/
    │   ├── restaurant.ts                      # Verified profile, menu items, culinary pillars, dining spaces
    │   ├── heroSlides.ts                      # 5 hero slide definitions, focal crops & Ken Burns variants
    │   └── foodStudio.ts                      # Dish configs, toppings, polygon masks & 44 particle lists
    ├── hooks/
    │   ├── usePrefersReducedMotion.ts         # Reactive prefers-reduced-motion hook
    │   ├── useRevealOnce.ts                   # Hardened one-shot scroll reveal with immediate viewport check
    │   └── useSubtleParallax.ts               # Lightweight desktop-only hero scroll parallax
    ├── types/
    │   └── restaurant.ts                      # Shared TypeScript interfaces
    └── utils/
        ├── distributionEngine.ts              # Seeded PRNG (Mulberry32) ingredient sprinkle/scatter engine
        └── foodMask.ts                        # Ray-casting polygon hit-test & offscreen Canvas alpha sampler
```

---

## Getting Started

### Prerequisites

- **Bun** (recommended — matches the committed `bun.lock`) **or** **Node.js 20+** with `npm`.

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/XsanZ02/ocean-bali.git
cd ocean-bali

# 2. Install dependencies (Bun matches bun.lock)
bun install

# 3. Start the Vite development server (port 3000)
bun run dev
```

Using `npm` instead:

```bash
npm install
npm run dev
```

### Production Build & Type Check

```bash
# Run TypeScript check (tsc --noEmit)
bun run lint

# Build production bundle to dist/
bun run build

# Preview the production build locally
bun run preview
```

### Environment Variables

The current application runs **completely client-side** and requires **no API keys or environment variables** to run locally. `.env.example` contains starter placeholders (`GEMINI_API_KEY`, `APP_URL`) from the workspace template, which are not read by the frontend code.

### Deployment Note (GitHub Pages)

This workspace does **not** currently include a `.github/workflows/` deployment file, `gh-pages` dependency, or custom `base` option in `vite.config.ts`. Deploying to a project subpath (`/<repo-name>/`) on GitHub Pages requires adding `base: '/ocean-bali/'` in `vite.config.ts` and updating root-relative asset URLs (`/src/assets/images/...`, `/images/food-studio/...`) or deploying to a root domain.

---

## Development Highlights

- **Pure-CSS Cinematic Hero Timing:** Five high-resolution `16:9` layers stay mounted inside a single parallax wrapper while alternating Ken Burns keyframes run strictly on the active and outgoing `<img>` elements. A single `window.setTimeout` handles slide advancement and pauses safely when the tab is hidden (`visibilitychange`) or when `prefers-reduced-motion` is active.
- **Pixel-Accurate Food Surface Validation:** In `src/utils/foodMask.ts`, Mode 1 dishes validate drops against normalized ray-casted multi-polygon masks, while Mode 2 **Pearl Lobster** decodes its transparent PNG cutout onto an offscreen HTML5 Canvas (`Uint8ClampedArray` alpha sampler) so toppings only stick to actual visible food pixels — rejecting empty plate rims and stone tabletop areas.
- **Deterministic Seasoning Engine:** `src/utils/distributionEngine.ts` uses a fast seeded Mulberry32 PRNG to place subtle variations of 44 photographed PNG particle sprites (garlic pepper, minced garlic, chili slices, scallion rings, ginger strips, coriander leaves) so strokes stay identical across re-renders and `localStorage` restores.
- **Hardened Scroll-Reveal Reliability:** `useRevealOnce` checks `getBoundingClientRect()` synchronously on mount and clips only the inner media wrapper (`EditorialImage`), preventing sections from getting stuck invisible behind `clip-path` or `loading="lazy"` stalls.
- **Production Asset Preservation:** `vite.config.ts` includes a `copy-unbundled-src-assets` build hook that copies `src/assets/` into `dist/src/assets/`, ensuring root-relative paths like `/src/assets/images/...` resolve cleanly in production builds.

---

## Project Status

### Implemented
- Full responsive editorial homepage from automatic hero slideshow through closing reservation band and footer.
- Asymmetrical Signature Selection layout with wrapped-safe sliding tab indicator.
- Upgraded Private Dining editorial section with dedicated interior photography and fallback UI.
- Interactive 2D Food Studio with Mode 1 across 3 dishes, Mode 2 layered composition for Pearl Lobster, particle scatter engine, and `localStorage` persistence.
- Verified WCAG AA contrast (`>= 5.47:1` on muted metadata), keyboard-accessible drawers, `prefers-reduced-motion` support, clean `tsc --noEmit`, and clean `vite build`.

### In Progress
- Capturing and committing rendered desktop (`1440px`), tablet (`768px`), and mobile (`390px` / `360px`) screenshots for portfolio documentation.

### Planned Improvements
- Mode 2 transparent overhead cutouts for **Steamed Tiger Grouper** and **Singapore Chili Papuan Crab**, plus optional transparent sauce overlays (`public/images/food-studio/sauces/`).
- Live headless browser visual regression checks (Playwright/Chromium) across standard viewports.
- Optional removal of unused starter template packages (`@google/genai`, `dotenv`, `express`) if the project remains purely static.
- Real backend/email reservation integration if adapted for an official deployment.
- Enhanced image optimization (responsive WebP/AVIF `srcset` generation) to reduce individual JPEG payload sizes (currently ~690–989 KB per hero/editorial photo).

---

## Disclaimer & Attribution

- **Unofficial Concept:** This project is an independent, unofficial website redesign concept created for educational and portfolio demonstration purposes. It is not the official website of, affiliated with, or endorsed by Ocean Dynasty Bali.
- **Business Information Reference:** Publicly listed restaurant details displayed in this concept (`Jl. Raya Kuta No. 23F, Kuta, Bali 80361, Indonesia`, `Daily · 10:00 AM – 10:00 PM`, `+62 811-1920-9007`, `oceandynastybali@gmail.com`) were cross-checked against `oceandynastybali.com`.
- **Photography & Cutout Assets:** Local photography under `src/assets/images/` and Food Studio derivatives under `public/images/food-studio/` were generated specifically for this concept prototype and are tracked in [`public/images/food-studio/ASSET_MANIFEST.md`](public/images/food-studio/ASSET_MANIFEST.md). No third-party stock URLs are referenced.
- **Typography:** `Cormorant Garamond`, `Manrope`, and `DM Mono` are served via Google Fonts under their respective open font licenses.
- **Icons:** UI icons are provided by [`lucide-react`](https://lucide.dev/).
- **License:** No `LICENSE` file is currently present in this repository. All third-party brand names belong to their respective owners.

---

<div align="center">

### Explore **Ocean Dynasty Bali** · [`XsanZ02/ocean-bali`](https://github.com/XsanZ02/ocean-bali)

*Independent portfolio project by **[@XsanZ02](https://github.com/XsanZ02)** — crafted as a study in restrained hospitality art direction, editorial layout rhythm, and tactile 2D web interaction.*

</div>
