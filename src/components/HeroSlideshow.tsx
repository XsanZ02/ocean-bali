import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { HERO_SLIDE_DURATION_MS, HERO_SLIDES } from '@/src/data/heroSlides';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';
import { useSubtleParallax } from '@/src/hooks/useSubtleParallax';
import { assetUrl } from '@/src/utils/assetUrl';

interface HeroSlideshowProps {
  onReserveClick: () => void;
}

export default function HeroSlideshow({ onReserveClick }: HeroSlideshowProps) {
  const reducedMotion = usePrefersReducedMotion();
  const parallaxY = useSubtleParallax(40);

  const [activeIndex, setActiveIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [cycleKey, setCycleKey] = useState(0);
  const [isTabHidden, setIsTabHidden] = useState(false);

  const timerRef = useRef<number | null>(null);
  const fadeCleanupRef = useRef<number | null>(null);
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const isPaused = reducedMotion || isTabHidden;

  // Pause safely when browser tab is backgrounded so timers stay clean
  useEffect(() => {
    const onVisibility = () => setIsTabHidden(document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Automatic cinematic progression with a single clean timer
  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (isPaused) return;

    timerRef.current = window.setTimeout(() => {
      const current = activeIndexRef.current;
      const next = (current + 1) % HERO_SLIDES.length;

      setPreviousIndex(current);
      setActiveIndex(next);
      setCycleKey((k) => k + 1);

      if (fadeCleanupRef.current !== null) {
        window.clearTimeout(fadeCleanupRef.current);
      }
      fadeCleanupRef.current = window.setTimeout(() => {
        setPreviousIndex(null);
        fadeCleanupRef.current = null;
      }, 1250);
    }, HERO_SLIDE_DURATION_MS);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activeIndex, isPaused]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      if (fadeCleanupRef.current !== null) {
        window.clearTimeout(fadeCleanupRef.current);
      }
    };
  }, []);

  const activeSlide = HERO_SLIDES[activeIndex];

  return (
    <section
      aria-label="Ocean Dynasty Bali featured stories"
      className="relative flex min-h-[90svh] flex-col justify-end overflow-hidden bg-hero-ink sm:min-h-[100svh]"
    >
      {/* Parallax outer wrapper keeps scroll transform separate from Ken Burns image transforms */}
      <div
        style={
          parallaxY > 0
            ? { transform: `translate3d(0, ${parallaxY}px, 0)` }
            : undefined
        }
        className="absolute inset-0 will-change-transform"
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const isOutgoing = idx === previousIndex;
          const shouldAnimate = isActive || isOutgoing;

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`pointer-events-none absolute inset-0 overflow-hidden bg-hero-ink transition-opacity duration-[1150ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? 'z-[1] opacity-100' : 'z-0 opacity-0'
              }`}
            >
              <img
                key={isActive ? `${slide.id}-${cycleKey}` : slide.id}
                src={assetUrl(slide.image)}
                alt={slide.imageAlt}
                loading="eager"
                decoding={idx === 0 ? 'sync' : 'async'}
                draggable={false}
                referrerPolicy="no-referrer"
                data-paused={isActive && isPaused ? 'true' : isOutgoing ? 'true' : 'false'}
                className={`h-full w-full object-cover will-change-transform ${
                  slide.objectPositionClass
                } ${shouldAnimate && !reducedMotion ? slide.kenBurnsVariant : ''}`}
              />
            </div>
          );
        })}
      </div>

      {/* Measured multi-stop dark Ink & Deep Jade scrims for guaranteed typography legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-canvas via-hero-ink/55 to-hero-ink/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-hero-ink/88 via-hero-ink/42 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_at_bottom_left,rgba(25,59,54,0.42),transparent_62%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 z-[2] h-32 bg-gradient-to-b from-hero-ink/75 to-transparent"
      />

      {/* Active slide editorial copy + independent staggered animations */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col px-6 pt-32 pb-12 sm:pt-36 lg:px-8 lg:pb-16">
        <div key={`${activeSlide.id}-${cycleKey}`} className="max-w-2xl">
          <p className="hero-slide-eyebrow font-mono text-[11px] font-normal tracking-[0.06em] text-hero-bronze sm:text-xs">
            <span>{activeSlide.index}</span>
            <span className="mx-2 text-hero-ivory/35" aria-hidden="true">
              ·
            </span>
            <span>{activeSlide.eyebrow}</span>
          </p>

          <h1 className="hero-slide-title mt-4 font-display text-[clamp(2.35rem,5vw,4.35rem)] leading-[1.06] font-normal tracking-tight text-ivory">
            {activeSlide.headline}
          </h1>

          <p className="hero-slide-copy mt-5 max-w-xl text-sm leading-relaxed text-hero-ivory/88 sm:text-base">
            {activeSlide.description}
          </p>

          <div className="hero-slide-cta mt-8 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onReserveClick}
              className="cursor-pointer whitespace-nowrap shrink-0 border border-hero-bronze bg-hero-bronze px-6 py-3 text-xs font-semibold tracking-[0.06em] text-canvas transition-[background-color,border-color] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brass-hover hover:bg-brass-hover"
            >
              {activeSlide.primaryCtaLabel}
            </button>
            <a
              href={activeSlide.secondaryCtaHref}
              className="editorial-link group inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 pb-1 text-xs font-medium tracking-[0.04em] text-hero-ivory transition-colors duration-[280ms] hover:text-brass"
            >
              {activeSlide.secondaryCtaLabel}
              <ArrowDownRight
                className="h-3.5 w-3.5 transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* Quiet non-interactive progress strip echoing the film rhythm */}
        <div
          aria-hidden="true"
          className="mt-14 grid grid-cols-5 gap-3 sm:mt-16 sm:max-w-lg sm:gap-5 lg:mt-20"
        >
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div key={slide.id} className="flex flex-col gap-2">
                <span
                  className={`font-mono text-[11px] tabular-nums transition-colors duration-[400ms] ${
                    isActive ? 'text-hero-ivory/90' : 'text-hero-ivory/35'
                  }`}
                >
                  {slide.index}
                </span>
                <span className="relative block h-px w-full overflow-hidden bg-hero-ivory/20">
                  {isActive && (
                    <span
                      key={`${slide.id}-${cycleKey}`}
                      data-paused={isPaused ? 'true' : 'false'}
                      className="hero-progress-bar absolute inset-0 bg-hero-bronze"
                    />
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
