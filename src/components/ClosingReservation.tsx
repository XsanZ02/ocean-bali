import { useState } from 'react';
import { Phone } from 'lucide-react';
import Reveal from '@/src/components/motion/Reveal';
import { EDITORIAL_IMAGES, RESTAURANT_PROFILE } from '@/src/data/restaurant';
import { useRevealOnce } from '@/src/hooks/useRevealOnce';
import { assetUrl } from '@/src/utils/assetUrl';

interface ClosingReservationProps {
  onReserveClick: () => void;
}

export default function ClosingReservation({
  onReserveClick,
}: ClosingReservationProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const { ref, revealed } = useRevealOnce<HTMLElement>({ threshold: 0.08 });

  return (
    <section
      ref={ref}
      aria-labelledby="closing-reservation-heading"
      className="relative overflow-hidden bg-hero-ink py-24 sm:py-28 lg:py-36"
    >
      <Reveal
        variant="rule"
        className="absolute top-0 right-0 left-0 z-10 h-px bg-hero-bronze/35"
      />

      {/* Full-bleed atmospheric evening table backdrop */}
      {!imageFailed ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <img
            src={assetUrl(EDITORIAL_IMAGES.closingBanner)}
            alt=""
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className={`h-full w-full object-cover object-center transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              revealed ? 'scale-100' : 'scale-[1.06]'
            }`}
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(25,59,54,0.55),rgba(16,29,28,0.98)_70%)]"
        />
      )}

      {/* Layered dark Ink & Deep Jade scrim keeps side candle lanterns visible while framing centered copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-canvas/85 via-hero-ink/55 to-canvas/92"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(14,12,11,0.72)_0%,rgba(16,29,28,0.35)_60%,rgba(14,12,11,0.55)_100%)]"
      />

      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center lg:px-8">
        <Reveal variant="fade-up" delayMs={60}>
          <p className="font-mono text-[11px] tracking-[0.12em] text-hero-bronze">
            Reservations · {RESTAURANT_PROFILE.district}
          </p>
        </Reveal>

        <Reveal variant="fade-up" delayMs={140}>
          <h2
            id="closing-reservation-heading"
            className="mt-4 font-display text-[clamp(2.25rem,4.8vw,4rem)] leading-[1.06] font-normal tracking-tight text-ivory"
          >
            An Evening Reserved at the Table
          </h2>
        </Reveal>

        <Reveal variant="fade-up" delayMs={210}>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-hero-ivory/85 sm:text-base">
            Join us for live-tank Cantonese seafood in the main dining room or reserve an
            enclosed suite for private gatherings and Sangjit ceremonies.
          </p>
        </Reveal>

        <Reveal variant="fade" delayMs={260}>
          <div className="mx-auto mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[11px] text-hero-ivory/75 tabular-nums">
            <span>{RESTAURANT_PROFILE.address}</span>
            <span aria-hidden="true" className="text-hero-bronze/70">
              ·
            </span>
            <span>{RESTAURANT_PROFILE.hours}</span>
          </div>
        </Reveal>

        <Reveal
          variant="fade-up"
          delayMs={320}
          className="mt-10 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-7"
        >
          <button
            type="button"
            onClick={onReserveClick}
            className="cursor-pointer whitespace-nowrap border border-hero-bronze bg-hero-bronze px-8 py-3.5 text-xs font-semibold tracking-[0.08em] text-canvas transition-[background-color,border-color] duration-[300ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brass-hover hover:bg-brass-hover"
          >
            Reserve Your Table
          </button>

          <a
            href={`tel:${RESTAURANT_PROFILE.phone.replace(/[^\d+]/g, '')}`}
            className="editorial-link inline-flex items-center gap-2 whitespace-nowrap pb-1 font-mono text-xs text-hero-ivory transition-colors duration-[280ms] hover:text-brass tabular-nums"
          >
            <Phone className="h-3.5 w-3.5 text-hero-bronze" aria-hidden="true" />
            {RESTAURANT_PROFILE.phone}
          </a>
        </Reveal>
      </div>
    </section>
  );
}
