import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Reveal from '@/src/components/motion/Reveal';
import { MENU_CATEGORIES, SIGNATURE_MENU } from '@/src/data/restaurant';
import type { DishCenterpieceId, MenuCategory } from '@/src/types/restaurant';
import EditorialImage from './EditorialImage';

interface MenuShowcaseProps {
  onCustomizeDish: (dishId: DishCenterpieceId) => void;
}

export default function MenuShowcase({ onCustomizeDish }: MenuShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('all');
  const [indicator, setIndicator] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    ready: boolean;
  }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const tabListRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<MenuCategory, HTMLButtonElement | null>>>({});

  const updateIndicator = () => {
    const activeBtn = tabRefs.current[activeCategory];
    const listEl = tabListRef.current;
    if (!activeBtn || !listEl) return;
    setIndicator({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    updateIndicator();
  }, [activeCategory]);

  useEffect(() => {
    const listEl = tabListRef.current;
    if (!listEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateIndicator);
    ro.observe(listEl);
    return () => ro.disconnect();
  }, [activeCategory]);

  const visibleItems =
    activeCategory === 'all'
      ? SIGNATURE_MENU
      : SIGNATURE_MENU.filter((item) => item.category === activeCategory);

  const featuredItems = visibleItems.filter((item) => Boolean(item.image));
  const typographicItems = visibleItems.filter((item) => !item.image);
  const hasAsymmetricSpread = featuredItems.length === 3;
  const leadDish = hasAsymmetricSpread ? featuredItems[0] : null;
  const companionDishes = hasAsymmetricSpread ? featuredItems.slice(1) : [];

  return (
    <section
      id="signatures"
      aria-labelledby="signatures-heading"
      className="relative bg-surface py-20 lg:py-28"
    >
      <Reveal variant="rule" className="absolute top-0 right-0 left-0 h-px bg-hairline" />

      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        {/* Section header + animated sliding active indicator tabs */}
        <div className="flex flex-col gap-8 border-b border-hairline pb-9 lg:flex-row lg:items-end lg:justify-between">
          <Reveal variant="fade-up" className="max-w-xl">
            <p className="font-mono text-[11px] tracking-[0.12em] text-hero-bronze">
              01 · Signature Selection
            </p>
            <h2
              id="signatures-heading"
              className="mt-3 font-display text-3xl font-normal tracking-tight text-ivory sm:text-4xl lg:text-[3.1rem] lg:leading-[1.06]"
            >
              From the Live Tanks &amp; Wok
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-sand sm:text-base">
              A focused selection of Ocean Dynasty Bali’s signature Cantonese and
              Southeast Asian dishes. Live catches are priced transparently at daily market
              rates per 100g.
            </p>
          </Reveal>

          <Reveal variant="fade" delayMs={140}>
            <div
              ref={tabListRef}
              role="tablist"
              aria-label="Filter signature menu"
              className="relative flex flex-wrap items-center gap-1 border border-hairline-subtle bg-canvas/75 p-1"
            >
              {indicator.ready && (
                <span
                  aria-hidden="true"
                  style={{
                    width: indicator.width,
                    height: indicator.height,
                    transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
                  }}
                  className="pointer-events-none absolute top-0 left-0 bg-brass transition-[transform,width,height] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              )}
              {MENU_CATEGORIES.map((category) => {
                const selected = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    ref={(el) => {
                      tabRefs.current[category.id] = el;
                    }}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => setActiveCategory(category.id)}
                    className={`relative z-10 cursor-pointer whitespace-nowrap shrink-0 px-3.5 py-2 text-xs font-medium transition-colors duration-[300ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      selected
                        ? 'text-canvas'
                        : 'text-sand hover:text-ivory'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>

        {/* Balanced Asymmetrical Editorial Spread for the 3 photographed signature catches */}
        {hasAsymmetricSpread && leadDish && (
          <div key={`spread-${activeCategory}`} className="mt-12 space-y-12 lg:space-y-14">
            {/* Row 1 — Full-width Lead Feature Dish (7-col native 4:3 photo + 5-col story) */}
            <article className="animate-editorial-in group grid grid-cols-1 items-center gap-8 border-b border-hairline pb-12 lg:grid-cols-12 lg:gap-12">
              {leadDish.image && (
                <div className="border border-hero-bronze/25 bg-canvas/55 p-1.5 sm:p-2 lg:col-span-7">
                  <EditorialImage
                    src={leadDish.image}
                    alt={leadDish.imageAlt ?? leadDish.name}
                    aspectClass="aspect-[4/3]"
                    reveal={activeCategory === 'all'}
                    revealDelayMs={0}
                  />
                </div>
              )}

              <div className="flex flex-col lg:col-span-5">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-sand">
                  <span className="text-hero-bronze tabular-nums">{leadDish.index}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadDish.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadDish.pricingNote}</span>
                </div>

                <h3 className="mt-3 font-display text-3xl font-normal leading-[1.1] text-ivory transition-colors duration-[320ms] group-hover:text-brass sm:text-[2.45rem]">
                  {leadDish.name}
                </h3>

                <div
                  aria-hidden="true"
                  className="my-5 h-px w-10 bg-hero-bronze/65"
                />

                <p className="text-sm leading-relaxed text-sand sm:text-[15px]">
                  {leadDish.description}
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-hairline-subtle pt-5">
                  <span className="text-xs text-sand-dim">{leadDish.preparationNote}</span>
                  {leadDish.customizableDishId && (
                    <button
                      type="button"
                      onClick={() => onCustomizeDish(leadDish.customizableDishId!)}
                      className="editorial-link inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 pb-0.5 text-xs font-medium text-brass transition-colors duration-[300ms] hover:text-ivory"
                    >
                      Open in Food Studio
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>
              </div>
            </article>

            {/* Row 2 — Balanced Companion Duo (native 4:3 framing, identical heights) */}
            <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-12">
              {companionDishes.map((item, idx) => (
                <article
                  key={item.id}
                  style={{ animationDelay: `${(idx + 1) * 90}ms` }}
                  className="animate-editorial-in group flex flex-col border-b border-hairline pb-7"
                >
                  {item.image && (
                    <EditorialImage
                      src={item.image}
                      alt={item.imageAlt ?? item.name}
                      aspectClass="aspect-[4/3]"
                      reveal={activeCategory === 'all'}
                      revealDelayMs={(idx + 1) * 95}
                      className="border border-hairline-subtle"
                    />
                  )}
                  <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-sand">
                    <span className="text-hero-bronze tabular-nums">{item.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.pricingNote}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-normal leading-tight text-ivory transition-colors duration-[320ms] group-hover:text-brass sm:text-[1.7rem]">
                    {item.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-sand">
                    {item.description}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-5">
                    <span className="text-xs text-sand-dim">{item.preparationNote}</span>
                    {item.customizableDishId && (
                      <button
                        type="button"
                        onClick={() => onCustomizeDish(item.customizableDishId!)}
                        className="editorial-link inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 pb-0.5 text-xs font-medium text-brass transition-colors duration-[300ms] hover:text-ivory"
                      >
                        Open in Food Studio
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Fallback standard grid if a filtered category ever holds a different count */}
        {!hasAsymmetricSpread && featuredItems.length > 0 && (
          <div
            key={`feat-${activeCategory}`}
            className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
          >
            {featuredItems.map((item, idx) => (
              <article
                key={item.id}
                style={{ animationDelay: `${idx * 75}ms` }}
                className="animate-editorial-in group flex flex-col border-b border-hairline pb-7"
              >
                {item.image && (
                  <EditorialImage
                    src={item.image}
                    alt={item.imageAlt ?? item.name}
                    aspectClass="aspect-[4/3]"
                    reveal={false}
                    className="border border-hairline-subtle"
                  />
                )}
                <div className="mt-5 flex items-center gap-2 font-mono text-[11px] text-sand">
                  <span className="tabular-nums text-hero-bronze">{item.index}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.categoryLabel}</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-normal text-ivory transition-colors duration-[320ms] group-hover:text-brass">
                  {item.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-sand">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        )}

        {/* Secondary roast, soups & starters — refined tasting-menu ledger */}
        {typographicItems.length > 0 && (
          <div
            key={`typo-${activeCategory}`}
            className={featuredItems.length > 0 ? 'mt-16 border-t border-hairline pt-12 lg:mt-20' : 'mt-10'}
          >
            <Reveal variant="fade" className="mb-7 flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-normal text-ivory sm:text-3xl">
                  Roast Classics, Soups &amp; First Courses
                </h3>
              </div>
              <span className="font-mono text-[11px] tracking-[0.06em] text-sand-dim tabular-nums">
                {typographicItems.length}{' '}
                {typographicItems.length === 1 ? 'selection' : 'selections'}
              </span>
            </Reveal>
            <div className="grid grid-cols-1 gap-x-12 md:grid-cols-2">
              {typographicItems.map((item, idx) => (
                <article
                  key={item.id}
                  style={{ animationDelay: `${idx * 65}ms` }}
                  className="animate-editorial-in group border-t border-hairline-subtle py-6 transition-colors duration-[300ms] hover:border-hero-bronze/45"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h4 className="font-display text-2xl font-normal text-ivory transition-colors duration-[280ms] group-hover:text-brass">
                      {item.name}
                    </h4>
                    <span className="whitespace-nowrap shrink-0 font-mono text-[11px] text-hero-bronze tabular-nums">
                      {item.index}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-sand-dim">
                    <span>{item.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.preparationNote}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.pricingNote}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-sand">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
