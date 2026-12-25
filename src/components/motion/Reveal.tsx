import type { ReactNode } from 'react';
import { useRevealOnce } from '@/src/hooks/useRevealOnce';

type RevealVariant = 'fade-up' | 'fade' | 'rule';

interface RevealProps {
  children?: ReactNode;
  variant?: RevealVariant;
  delayMs?: number;
  className?: string;
  threshold?: number;
}

/**
 * Reusable editorial scroll-reveal wrapper using GPU transform/opacity transitions.
 * Fires once per element entering view and respects prefers-reduced-motion.
 */
export default function Reveal({
  children,
  variant = 'fade-up',
  delayMs = 0,
  className = '',
  threshold,
}: RevealProps) {
  const { ref, revealed } = useRevealOnce<HTMLDivElement>({ threshold });
  const variantClass =
    variant === 'rule'
      ? 'reveal-rule'
      : variant === 'fade'
        ? 'reveal-fade'
        : 'reveal-fade-up';

  return (
    <div
      ref={ref}
      data-revealed={revealed ? 'true' : 'false'}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`${variantClass} ${className}`}
    >
      {children}
    </div>
  );
}
