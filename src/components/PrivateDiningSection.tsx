import { useState } from 'react';
import { Utensils } from 'lucide-react';
import Reveal from '@/src/components/motion/Reveal';
import { DINING_SPACES, RESTAURANT_PROFILE } from '@/src/data/restaurant';
import { useRevealOnce } from '@/src/hooks/useRevealOnce';
import { assetUrl } from '@/src/utils/assetUrl';

interface PrivateDiningSectionProps {
  onInquireClick: () => void;
}

export default function PrivateDiningSection({
  onInquireClick,
}: PrivateDiningSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const { ref: imageRef, revealed: imageRevealed } = useRevealOnce<HTMLDivElement>({
    threshold: 0.05,
  });

  return (
    <section
      id="private-dining"
      aria-labelledby="private-dining-heading"
      className="relative bg-surface py-20 lg:py-28"
    >
      <Reveal
        variant="rule"
        className="absolute top-0 right-0 left-0 h-px bg-hairline"
      />

      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT COLUMN — 58% width visual storytelling feature */}
          <figure className="group flex flex-col lg:col-span-7">
            <div className="relative flex flex-1 flex-col border border-hero-bronze/25 bg-canvas/55 p-2 sm:p-2.5">
              <div
                ref={imageRef}
                className="relative w-full flex-1 overflow-hidden bg-hero-ink aspect-[4/3] lg:aspect-auto lg:min-h-[540px]"
              >
                {imageFailed ? (
                  <div className="flex h-full min-h-[320px] w-full flex-col items-center justify-center bg-gradient-to-br from-hero-jade/60 via-hero-ink to-canvas px-8 py-12 text-center">
                    <span className="font-mono text-[11px] tracking-[0.12em] text-hero-bronze">
                      03 / PRIVATE DINING
                    </span>
                    <div
                      aria-hidden="true"
                      className="my-5 h-px w-12 bg-hero-bronze/50"
                    />
                    <Utensils
                      className="h-6 w-6 text-hero-bronze/80"
                      aria-hidden="true"
                    />
                    <p className="mt-4 max-w-xs font-display text-2xl font-normal text-ivory">
                      Private Dining Collection
                    </p>
                    <p className="mt-2 max-w-sm text-xs leading-relaxed text-hero-ivory/75">
                      An intimate setting for exceptional gatherings.
                    </p>
                  </div>
                ) : (
                  <div
                    data-revealed={imageRevealed ? 'true' : 'false'}
                    className="pd-image-mask absolute inset-0"
                  >
                    <div className="pd-image-scale h-full w-full">
                      <img
                        src={assetUrl(RESTAURANT_PROFILE.privateDiningImage)}
                        alt="Luxury Cantonese private dining room at Ocean Dynasty Bali featuring a grand circular dark marble table with recessed walnut lazy Susan, dark stoneware settings, antique brass flatware, glowing bronze ring chandelier, carved wooden lattice screens, and twilight tropical garden views."
                        loading="eager"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setImageFailed(true)}
                        className="h-full w-full object-cover object-[50%_58%] transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:scale-[1.03]"
                      />
                    </div>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-canvas/80 via-canvas/25 to-transparent"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-5 pb-4 sm:px-6 sm:pb-5">
                      <span className="font-mono text-[11px] tracking-[0.08em] text-hero-ivory/90 tabular-nums">
                        03 / PRIVATE DINING
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden h-px flex-1 bg-hero-bronze/35 sm:block"
                      />
                      <span className="hidden text-[11px] tracking-[0.02em] text-hero-ivory/80 sm:inline">
                        Kuta Sanctuary
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <figcaption className="mt-3.5 flex items-center gap-4 px-0.5">
              <span
                aria-hidden="true"
                className="h-px w-8 shrink-0 bg-hero-bronze/65"
              />
              <span className="text-xs italic tracking-[0.01em] text-sand">
                An intimate setting for exceptional gatherings.
              </span>
            </figcaption>
          </figure>

          {/* RIGHT COLUMN — 42% width preserved editorial details */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <Reveal variant="fade-up" delayMs={80}>
                <div className="flex items-center gap-3">
                  <p className="font-mono text-[11px] tracking-[0.14em] text-hero-bronze uppercase">
                    Private Dining Collection
                  </p>
                </div>
                <div
                  aria-hidden="true"
                  className="mt-4 h-px w-12 bg-hero-bronze/75"
                />
                <h2
                  id="private-dining-heading"
                  className="mt-5 font-display text-3xl font-normal tracking-tight text-ivory sm:text-[2.5rem] sm:leading-[1.1]"
                >
                  Private Rooms &amp; Sangjit Ceremonies
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-sand">
                  Designed for milestone family reunions, executive banquets, and
                  traditional Sangjit celebrations, each enclosed suite pairs dark
                  rosewood privacy screens with calm terrace access.
                </p>
              </Reveal>

              <div className="mt-8 divide-y divide-hairline-subtle border-y border-hairline-subtle">
                {DINING_SPACES.map((space, idx) => (
                  <Reveal
                    key={space.id}
                    variant="fade-up"
                    delayMs={160 + idx * 75}
                    className="py-5"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-xl font-normal text-ivory sm:text-[1.35rem]">
                        {space.label}
                      </h3>
                      <span className="whitespace-nowrap shrink-0 font-mono text-[11px] text-hero-bronze tabular-nums">
                        {space.capacity}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-sand">
                      {space.summary}
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>

            <Reveal variant="fade-up" delayMs={380} className="mt-9">
              <button
                type="button"
                onClick={onInquireClick}
                className="cursor-pointer whitespace-nowrap border border-hero-bronze bg-hero-bronze px-7 py-3.5 text-xs font-semibold tracking-[0.06em] text-canvas transition-[background-color,border-color] duration-[300ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brass-hover hover:bg-brass-hover"
              >
                Inquire for Private Dining
              </button>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
