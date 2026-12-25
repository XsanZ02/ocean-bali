/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import ClosingReservation from '@/src/components/ClosingReservation';
import EditorialImage from '@/src/components/EditorialImage';
import FoodStudio from '@/src/components/FoodStudio';
import Footer from '@/src/components/Footer';
import Header from '@/src/components/Header';
import HeroSlideshow from '@/src/components/HeroSlideshow';
import MenuShowcase from '@/src/components/MenuShowcase';
import Reveal from '@/src/components/motion/Reveal';
import PrivateDiningSection from '@/src/components/PrivateDiningSection';
import ReservationDrawer from '@/src/components/ReservationDrawer';
import {
  DEFAULT_CUSTOMIZATION,
  getDishConfig,
} from '@/src/data/foodStudio';
import {
  CULINARY_PILLARS,
  EDITORIAL_IMAGES,
  RESTAURANT_PROFILE,
} from '@/src/data/restaurant';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';
import type {
  DishCenterpieceId,
  DishCustomization,
  ReservationDraft,
} from '@/src/types/restaurant';

const DISH_STORAGE_KEY = 'odb_food_studio_v3';
const RESERVATION_STORAGE_KEY = 'odb_reservation_v1';

function loadStoredJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion();

  const [customization, setCustomization] = useState<DishCustomization>(() => {
    const stored = loadStoredJson<DishCustomization>(DISH_STORAGE_KEY);
    if (
      stored &&
      (stored.dishId === 'lobster' ||
        stored.dishId === 'grouper' ||
        stored.dishId === 'crab') &&
      (stored.mode === 'complete' || stored.mode === 'layered') &&
      Array.isArray(stored.layers) &&
      Array.isArray(stored.strokes)
    ) {
      const cfg = getDishConfig(stored.dishId);
      const safeMode = stored.mode === 'layered' && cfg.layeredAssets ? 'layered' : 'complete';
      return {
        dishId: cfg.id,
        mode: safeMode,
        layers: stored.layers,
        strokes: stored.strokes,
      };
    }
    return DEFAULT_CUSTOMIZATION;
  });

  const [attachedDish, setAttachedDish] = useState<DishCustomization | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [savedReservation, setSavedReservation] = useState<ReservationDraft | null>(
    () => loadStoredJson<ReservationDraft>(RESERVATION_STORAGE_KEY)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(DISH_STORAGE_KEY, JSON.stringify(customization));
    } catch {
      // Ignore storage quota errors
    }
  }, [customization]);

  function handleSaveReservation(draft: ReservationDraft) {
    setSavedReservation(draft);
    try {
      window.localStorage.setItem(RESERVATION_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota errors
    }
  }

  function handleClearReservation() {
    setSavedReservation(null);
    try {
      window.localStorage.removeItem(RESERVATION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  function handleCustomizeDish(dishId: DishCenterpieceId) {
    const cfg = getDishConfig(dishId);
    setCustomization({
      dishId: cfg.id,
      mode: cfg.defaultMode,
      layers: cfg.defaultCompleteLayers.map((l) => ({ ...l })),
      strokes: [],
    });
    const el = document.getElementById('atelier');
    el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  function handleAttachToReservation() {
    setAttachedDish(customization);
    setDrawerOpen(true);
  }

  return (
    <div id="top" className="min-h-screen bg-canvas text-ivory">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-brass focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-canvas"
      >
        Skip to main content
      </a>

      <Header onReserveClick={() => setDrawerOpen(true)} />

      <main id="main-content">
        {/* Cinematic full-screen hero slideshow */}
        <HeroSlideshow onReserveClick={() => setDrawerOpen(true)} />

        {/* Quiet 4-column information strip below hero — crisp borders on mobile, tablet 2x2 & desktop 4x1 */}
        <section
          aria-label="Restaurant details"
          className="relative bg-surface"
        >
          <Reveal variant="rule" className="absolute top-0 right-0 left-0 h-px bg-hairline" />
          <div className="mx-auto grid max-w-6xl grid-cols-1 px-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
            {[
              {
                label: 'Location',
                value: 'Jl. Raya Kuta No. 23F, Bali',
                border: 'border-b border-hairline-subtle sm:border-r lg:border-b-0',
                pad: 'py-5 sm:pr-6 lg:py-6',
              },
              {
                label: 'Opening Hours',
                value: 'Daily · 10:00 AM – 10:00 PM',
                border: 'border-b border-hairline-subtle lg:border-b-0 lg:border-r',
                pad: 'py-5 sm:pl-6 lg:px-6 lg:py-6',
                tabular: true,
              },
              {
                label: 'Live Seafood Tanks',
                value: 'Market Weight · Priced per 100g',
                border: 'border-b border-hairline-subtle sm:border-b-0 sm:border-r',
                pad: 'py-5 sm:pr-6 lg:px-6 lg:py-6',
              },
              {
                label: 'Direct Inquiries',
                value: RESTAURANT_PROFILE.phone,
                border: '',
                pad: 'py-5 sm:pl-6 lg:pl-6 lg:py-6',
                tabular: true,
              },
            ].map((item, idx) => (
              <Reveal
                key={item.label}
                variant="fade"
                delayMs={idx * 65}
                className={`${item.border} ${item.pad}`}
              >
                <p className="font-mono text-[10px] tracking-[0.12em] text-hero-bronze/90">
                  {item.label}
                </p>
                <p
                  className={`mt-1.5 text-xs font-medium text-ivory ${
                    item.tabular ? 'tabular-nums' : ''
                  }`}
                >
                  {item.value}
                </p>
              </Reveal>
            ))}
          </div>
          <Reveal variant="rule" className="absolute right-0 bottom-0 left-0 h-px bg-hairline" />
        </section>

        {/* Philosophy section — editorial manifesto + wide craft photography + numbered pillars */}
        <section
          id="philosophy"
          aria-labelledby="philosophy-heading"
          className="bg-canvas py-20 lg:py-28"
        >
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
              <Reveal variant="fade-up" className="lg:col-span-6">
                <p className="font-mono text-[11px] tracking-[0.12em] text-hero-bronze">
                  House Philosophy
                </p>
                <h2
                  id="philosophy-heading"
                  className="mt-3 font-display text-3xl font-normal leading-[1.08] tracking-tight text-ivory sm:text-4xl lg:text-[2.85rem]"
                >
                  Restrained Cantonese Mastery Along Kuta’s Coastal Corridor
                </h2>
              </Reveal>
              <Reveal variant="fade-up" delayMs={120} className="lg:col-span-6 lg:pb-1">
                <p className="max-w-xl text-sm leading-relaxed text-sand sm:text-base">
                  Ocean Dynasty Bali brings together the precision of classic Hong Kong
                  seafood kitchens and the warmth of Balinese hospitality. Every evening
                  begins at the live display tanks and settles around grand circular
                  tables designed for unhurried conversation, shared platters, and quiet
                  celebration.
                </p>
              </Reveal>
            </div>

            {/* Wide atmospheric hospitality & tea craft photograph */}
            <figure className="group mt-12 lg:mt-14">
              <div className="border border-hairline-subtle bg-surface/50 p-1.5 sm:p-2">
                <EditorialImage
                  src={EDITORIAL_IMAGES.philosophyCraft}
                  alt="Matte black cast-iron teapot pouring golden-amber oolong tea into pale celadon porcelain on honed dark jade basalt beside hand-julienned ginger and brass chopsticks."
                  aspectClass="aspect-[16/9]"
                  reveal
                  hoverZoom
                />
              </div>
              <figcaption className="mt-3 flex items-center gap-4 px-0.5">
                <span aria-hidden="true" className="h-px w-8 shrink-0 bg-hero-bronze/60" />
                <span className="text-xs italic text-sand-dim">
                  Evening hospitality shaped around warm tea service, honed jade stone, and fresh aromatics.
                </span>
              </figcaption>
            </figure>

            <Reveal variant="rule" className="mt-12 h-px bg-hairline lg:mt-14" />

            <div className="grid grid-cols-1 gap-10 pt-10 md:grid-cols-3 md:gap-8">
              {CULINARY_PILLARS.map((pillar, idx) => (
                <Reveal
                  key={pillar.index}
                  variant="fade-up"
                  delayMs={idx * 90}
                  className="md:border-r md:border-hairline-subtle md:pr-8 md:last:border-r-0 md:last:pr-0"
                >
                  <p className="font-mono text-[11px] tracking-[0.08em] text-hero-bronze tabular-nums">
                    {pillar.index}
                  </p>
                  <h3 className="mt-2.5 font-display text-2xl font-normal text-ivory">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-sand">
                    {pillar.detail}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Signature Menu Showcase */}
        <MenuShowcase onCustomizeDish={handleCustomizeDish} />

        {/* Interactive Hybrid Photorealistic 2D Food Studio */}
        <FoodStudio
          customization={customization}
          onChange={setCustomization}
          onAttachToReservation={handleAttachToReservation}
        />

        {/* Private Dining & Ceremonies */}
        <PrivateDiningSection onInquireClick={() => setDrawerOpen(true)} />

        {/* Atmospheric closing reservation call to action */}
        <ClosingReservation onReserveClick={() => setDrawerOpen(true)} />
      </main>

      <Footer onReserveClick={() => setDrawerOpen(true)} />

      <ReservationDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        attachedDish={attachedDish}
        onDetachDish={() => setAttachedDish(null)}
        savedReservation={savedReservation}
        onSaveReservation={handleSaveReservation}
        onClearReservation={handleClearReservation}
      />
    </div>
  );
}
