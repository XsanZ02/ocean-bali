import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

/**
 * Whisper-subtle GPU-only scroll parallax for large hero photography.
 * Automatically disabled for reduced-motion preferences and narrow mobile screens.
 */
export function useSubtleParallax(maxOffsetPx = 42): number {
  const reducedMotion = usePrefersReducedMotion();
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setOffsetY(0);
      return;
    }

    const mq = window.matchMedia('(min-width: 768px)');
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      if (!mq.matches) {
        setOffsetY(0);
        return;
      }
      const vh = window.innerHeight || 800;
      const progress = Math.min(1, Math.max(0, window.scrollY / vh));
      const next = Math.round(progress * maxOffsetPx * 10) / 10;
      setOffsetY(next);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    mq.addEventListener('change', onScroll);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      mq.removeEventListener('change', onScroll);
    };
  }, [reducedMotion, maxOffsetPx]);

  return offsetY;
}
