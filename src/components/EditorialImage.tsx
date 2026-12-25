import { useState } from 'react';
import { Utensils } from 'lucide-react';
import { useRevealOnce } from '@/src/hooks/useRevealOnce';
import { assetUrl } from '@/src/utils/assetUrl';

interface EditorialImageProps {
  src: string;
  alt: string;
  aspectClass: string;
  priority?: boolean;
  reveal?: boolean;
  revealDelayMs?: number;
  hoverZoom?: boolean;
  className?: string;
}

export default function EditorialImage({
  src,
  alt,
  aspectClass,
  priority = false,
  reveal = true,
  revealDelayMs = 0,
  hoverZoom = true,
  className = '',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);
  const { ref, revealed } = useRevealOnce<HTMLDivElement>({ threshold: 0.05 });

  const shouldReveal = reveal && !priority;

  return (
    <div
      ref={shouldReveal ? ref : undefined}
      className={`relative overflow-hidden bg-surface-elevated ${aspectClass} ${className}`}
    >
      {failed ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-surface-elevated via-surface to-canvas p-6 text-center">
          <Utensils className="h-6 w-6 text-brass/70" aria-hidden="true" />
          <p className="mt-3 max-w-xs font-display text-lg text-ivory/90">{alt}</p>
        </div>
      ) : (
        <div
          data-revealed={shouldReveal ? (revealed ? 'true' : 'false') : undefined}
          style={
            shouldReveal && revealDelayMs > 0
              ? { transitionDelay: `${revealDelayMs}ms` }
              : undefined
          }
          className={`h-full w-full ${shouldReveal ? 'reveal-curtain' : ''}`}
        >
          <div
            style={
              shouldReveal && revealDelayMs > 0
                ? { transitionDelay: `${revealDelayMs}ms` }
                : undefined
            }
            className={`h-full w-full ${shouldReveal ? 'reveal-curtain-media' : ''}`}
          >
            <img
              src={assetUrl(src)}
              alt={alt}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className={`h-full w-full object-cover ${
                hoverZoom
                  ? 'transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:scale-[1.035]'
                  : ''
              }`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
