import { useEffect, useRef, useState, type RefObject } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface UseRevealOnceOptions {
  threshold?: number;
  rootMargin?: string;
}

/**
 * Latches `revealed = true` the first time an element enters or sits within
 * the viewport, then disconnects the observer so sections never stay blank
 * or re-animate on scroll jitter.
 */
export function useRevealOnce<T extends HTMLElement = HTMLDivElement>(
  options: UseRevealOnceOptions = {}
): { ref: RefObject<T | null>; revealed: boolean } {
  const { threshold = 0.05, rootMargin = '0px 0px 80px 0px' } = options;
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<T | null>(null);
  const [revealed, setRevealed] = useState<boolean>(() => {
    if (reducedMotion) return true;
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (reducedMotion || revealed) {
      if (reducedMotion && !revealed) setRevealed(true);
      return;
    }
    const node = ref.current;
    if (!node) return;

    // Immediate viewport check prevents clipped or pre-scrolled sections from remaining hidden
    const rect = node.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    if (rect.top < vh + 80 && rect.bottom > -80) {
      setRevealed(true);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < vh) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion, revealed, threshold, rootMargin]);

  return { ref, revealed };
}
