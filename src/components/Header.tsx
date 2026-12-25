import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RESTAURANT_PROFILE } from '@/src/data/restaurant';

interface HeaderProps {
  onReserveClick: () => void;
}

const NAV_LINKS = [
  { href: '#philosophy', label: 'Philosophy' },
  { href: '#signatures', label: 'Signatures' },
  { href: '#atelier', label: 'Food Studio' },
  { href: '#private-dining', label: 'Private Dining' },
];

export default function Header({ onReserveClick }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'border-b border-hairline bg-canvas/92 backdrop-blur-md'
            : 'border-b border-transparent bg-gradient-to-b from-canvas/85 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:h-[72px] lg:px-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 font-display text-xl font-medium tracking-[0.04em] text-ivory transition-colors hover:text-brass sm:text-2xl"
          >
            {RESTAURANT_PROFILE.name}
          </a>

          {/* Zone 2: 4 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="editorial-link whitespace-nowrap shrink-0 py-1 text-xs font-medium tracking-[0.04em] text-sand transition-colors duration-[300ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-ivory"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary action (desktop) + mobile menu toggle */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={onReserveClick}
              className="hidden cursor-pointer whitespace-nowrap shrink-0 border border-brass bg-brass px-4 py-2 text-xs font-semibold tracking-[0.04em] text-canvas transition-[background-color,border-color] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brass-hover hover:bg-brass-hover md:inline-flex"
            >
              Reserve Table
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-hairline text-ivory transition-colors hover:border-brass md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation overlay */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="animate-overlay-in fixed inset-0 z-50 flex flex-col bg-canvas px-6 py-5 md:hidden"
        >
          <div className="flex items-center justify-between border-b border-hairline pb-4">
            <span className="font-display text-2xl tracking-[0.04em] text-ivory">
              {RESTAURANT_PROFILE.name}
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-hairline text-ivory"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav className="mt-8 flex flex-col gap-2" aria-label="Mobile menu links">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-hairline-subtle py-4 font-display text-3xl text-ivory transition-colors hover:text-brass"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-auto space-y-4 border-t border-hairline pt-6">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onReserveClick();
              }}
              className="w-full cursor-pointer border border-brass bg-brass py-3.5 text-sm font-semibold text-canvas transition-colors hover:bg-brass-hover"
            >
              Reserve Table
            </button>
            <p className="text-xs text-sand">{RESTAURANT_PROFILE.hours}</p>
          </div>
        </div>
      )}
    </>
  );
}
