import Reveal from '@/src/components/motion/Reveal';
import { RESTAURANT_PROFILE } from '@/src/data/restaurant';

interface FooterProps {
  onReserveClick: () => void;
}

export default function Footer({ onReserveClick }: FooterProps) {
  return (
    <footer className="relative bg-canvas pt-16 pb-12 lg:pt-20 lg:pb-14">
      <Reveal variant="rule" className="absolute top-0 right-0 left-0 h-px bg-hairline" />

      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
          {/* Brand identity & quiet reservation trigger */}
          <Reveal variant="fade-up" delayMs={0} className="md:col-span-5">
            <div aria-hidden="true" className="mb-5 h-px w-10 bg-hero-bronze/75" />
            <p className="font-display text-3xl font-normal tracking-[0.04em] text-ivory sm:text-[2.1rem]">
              {RESTAURANT_PROFILE.name}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-sand">
              {RESTAURANT_PROFILE.tagline}
            </p>
            <button
              type="button"
              onClick={onReserveClick}
              className="editorial-link mt-7 cursor-pointer pb-1 font-mono text-[11px] tracking-[0.06em] text-hero-bronze transition-colors duration-[300ms] hover:text-ivory"
            >
              Request a Table or Private Suite
            </button>
          </Reveal>

          {/* Real address, hours & contact details */}
          <Reveal variant="fade-up" delayMs={90} className="space-y-3 text-sm md:col-span-4">
            <p className="font-mono text-[11px] tracking-[0.12em] text-hero-bronze">
              Visit &amp; Direct Contact
            </p>
            <p className="leading-relaxed text-ivory">{RESTAURANT_PROFILE.address}</p>
            <p className="text-sand tabular-nums">{RESTAURANT_PROFILE.hours}</p>
            <div className="space-y-1.5 pt-1 text-sand">
              <p className="tabular-nums">
                <a
                  href={`tel:${RESTAURANT_PROFILE.phone.replace(/[^\d+]/g, '')}`}
                  className="editorial-link inline-block pb-0.5 transition-colors duration-[280ms] hover:text-ivory"
                >
                  {RESTAURANT_PROFILE.phone}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${RESTAURANT_PROFILE.email}`}
                  className="editorial-link inline-block pb-0.5 transition-colors duration-[280ms] hover:text-ivory"
                >
                  {RESTAURANT_PROFILE.email}
                </a>
              </p>
            </div>
          </Reveal>

          {/* Page navigation */}
          <Reveal variant="fade-up" delayMs={160} className="space-y-3 text-sm md:col-span-3">
            <p className="font-mono text-[11px] tracking-[0.12em] text-hero-bronze">
              Explore
            </p>
            <ul className="space-y-2.5 text-sand">
              <li>
                <a
                  href="#philosophy"
                  className="editorial-link inline-block pb-0.5 transition-colors duration-[280ms] hover:text-ivory"
                >
                  Philosophy
                </a>
              </li>
              <li>
                <a
                  href="#signatures"
                  className="editorial-link inline-block pb-0.5 transition-colors duration-[280ms] hover:text-ivory"
                >
                  Signature Dishes
                </a>
              </li>
              <li>
                <a
                  href="#atelier"
                  className="editorial-link inline-block pb-0.5 transition-colors duration-[280ms] hover:text-ivory"
                >
                  Food Studio
                </a>
              </li>
              <li>
                <a
                  href="#private-dining"
                  className="editorial-link inline-block pb-0.5 transition-colors duration-[280ms] hover:text-ivory"
                >
                  Private Dining
                </a>
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal
          variant="fade"
          delayMs={200}
          className="mt-14 flex flex-col gap-3 border-t border-hairline-subtle pt-6 text-xs text-sand-dim md:flex-row md:items-center md:justify-between"
        >
          <p className="max-w-2xl leading-relaxed">
            {RESTAURANT_PROFILE.conceptNotice}
          </p>
          <p className="whitespace-nowrap shrink-0 font-mono text-[11px] tabular-nums">
            © 2026 Redesign Concept
          </p>
        </Reveal>
      </div>
    </footer>
  );
}
