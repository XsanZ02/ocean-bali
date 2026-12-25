import type {
  FoodSurfaceMask,
  PlacedToppingLayer,
  ScatterParticle,
  ToppingAssetConfig,
} from '@/src/types/restaurant';
import {
  findPolygonRegionAt,
  isPointInAlphaMask,
  type AlphaMaskSampler,
} from '@/src/utils/foodMask';

/**
 * Deterministic fast PRNG (Mulberry32) so compositions stay completely stable
 * across React re-renders, resizes, and localStorage restores.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function isPointInsideFoodMask(
  xPct: number,
  yPct: number,
  mask: FoodSurfaceMask,
  sampler: AlphaMaskSampler | null
): boolean {
  if (xPct < 0 || xPct > 100 || yPct < 0 || yPct > 100) return false;
  if (mask.kind === 'polygons') {
    return Boolean(findPolygonRegionAt(xPct, yPct, mask.polygons));
  }
  return isPointInAlphaMask(xPct, yPct, mask, sampler);
}

/**
 * Returns the nearest valid region or null for subtle visual target highlighting.
 */
export function getMaskRegionAt(
  xPct: number,
  yPct: number,
  mask: FoodSurfaceMask,
  sampler: AlphaMaskSampler | null
): { id: string; label: string } | null {
  if (xPct < 0 || xPct > 100 || yPct < 0 || yPct > 100) return null;
  if (mask.kind === 'polygons') {
    const region = findPolygonRegionAt(xPct, yPct, mask.polygons);
    return region ? { id: region.id, label: region.label } : null;
  }
  return isPointInAlphaMask(xPct, yPct, mask, sampler)
    ? { id: 'alpha-food', label: mask.surfaceLabel }
    : null;
}

export interface StampOptions {
  topping: ToppingAssetConfig;
  centerXPct: number;
  centerYPct: number;
  radiusPct: number;
  density: number;
  foodFlowAngleDeg: number;
  /** Optional unit drag direction angle (degrees) for subtle wrist-flick scatter */
  strokeAngleDeg?: number;
  mask: FoodSurfaceMask;
  alphaSampler: AlphaMaskSampler | null;
  existingPoints: { xPct: number; yPct: number }[];
  seed: number;
  strokeId: string;
  sequenceOffset: number;
}

/**
 * Generates naturally distributed, non-uniform, food-mask-constrained particles
 * around a pointer path point. Avoids central piles, grid symmetry, and excessive overlap.
 */
export function generateSprinkleStampParticles(options: StampOptions): ScatterParticle[] {
  const {
    topping,
    centerXPct,
    centerYPct,
    radiusPct,
    density,
    foodFlowAngleDeg,
    strokeAngleDeg,
    mask,
    alphaSampler,
    existingPoints,
    seed,
    strokeId,
    sequenceOffset,
  } = options;

  const dist = topping.distribution;
  const rng = createSeededRng(seed);
  const targetCount = Math.max(
    1,
    Math.round(dist.particlesPerStamp * Math.max(0.35, Math.min(2.2, density)))
  );
  // Density modulates minimum spacing slightly so dense seasoning fills gaps cleanly without stacking
  const effectiveMinSpacing = dist.minSpacingPct / Math.sqrt(Math.max(0.6, density));
  const accepted: ScatterParticle[] = [];
  const occupied = existingPoints.slice(-140);
  const maxAttempts = targetCount * 10;
  let lastVariantIdx = -1;

  for (let attempt = 0; attempt < maxAttempts && accepted.length < targetCount; attempt++) {
    // Organic outward-weighted radial scatter prevents unnatural dense piles at the exact center
    const angle = rng() * Math.PI * 2;
    const rawR = Math.pow(rng(), dist.behavior === 'fine-seasoning' ? 0.56 : 0.48);
    // Subtle organic stretch along the drag path (or dish axis) for realistic wrist motion
    const axisRad =
      strokeAngleDeg !== undefined
        ? (strokeAngleDeg * Math.PI) / 180
        : (foodFlowAngleDeg * Math.PI) / 180;
    const localX = Math.cos(angle) * rawR * radiusPct * 1.15;
    const localY = Math.sin(angle) * rawR * radiusPct * 0.85;
    const dx = localX * Math.cos(axisRad) - localY * Math.sin(axisRad);
    const dy = localX * Math.sin(axisRad) + localY * Math.cos(axisRad);

    const xPct = centerXPct + dx;
    const yPct = centerYPct + dy;

    // Hard boundary check: reject every particle outside the actual food contour mask
    if (!isPointInsideFoodMask(xPct, yPct, mask, alphaSampler)) continue;

    // Soft collision spacing check against existing and newly placed pieces
    let tooClose = false;
    for (let i = occupied.length - 1; i >= 0; i--) {
      const other = occupied[i];
      if (Math.hypot(xPct - other.xPct, yPct - other.yPct) < effectiveMinSpacing) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;

    // Avoid repeating the exact same PNG variant twice in a row
    let vIdx = Math.floor(rng() * dist.variants.length);
    if (dist.variants.length > 1 && vIdx === lastVariantIdx) {
      vIdx = (vIdx + 1 + Math.floor(rng() * (dist.variants.length - 1))) % dist.variants.length;
    }
    lastVariantIdx = vIdx;

    const baseAngle = dist.alignWithDishFlow ? foodFlowAngleDeg : 0;
    const rotationDeg = Math.round(baseAngle + (rng() * 2 - 1) * dist.rotationSpreadDeg);
    const scale =
      Math.round((dist.minScale + rng() * (dist.maxScale - dist.minScale)) * 100) / 100;
    const opacity =
      Math.round((dist.minOpacity + rng() * (dist.maxOpacity - dist.minOpacity)) * 100) /
      100;

    const rx = Math.round(xPct * 100) / 100;
    const ry = Math.round(yPct * 100) / 100;

    accepted.push({
      id: `${strokeId}-p-${sequenceOffset + accepted.length}`,
      variantUrl: dist.variants[vIdx],
      xPct: rx,
      yPct: ry,
      scale,
      rotationDeg,
      opacity,
    });
    occupied.push({ xPct: rx, yPct: ry });
  }

  return accepted;
}

/**
 * Creates a single deterministic piece for Place Mode (ginger strip, chili slice, leaf, etc.)
 * picking a varied real PNG cutout and natural dish-aligned rotation.
 */
export function createSinglePlacedPiece(params: {
  id: string;
  topping: ToppingAssetConfig;
  xPct: number;
  yPct: number;
  foodFlowAngleDeg: number;
  seed: number;
  zIndex: number;
  existingCount: number;
}): PlacedToppingLayer {
  const { id, topping, xPct, yPct, foodFlowAngleDeg, seed, zIndex, existingCount } =
    params;
  const dist = topping.distribution;
  const rng = createSeededRng(seed);
  const vIdx = (existingCount + Math.floor(rng() * dist.variants.length)) % dist.variants.length;
  const baseAngle = dist.alignWithDishFlow ? foodFlowAngleDeg : 0;
  const rotationDeg = Math.round(baseAngle + (rng() * 2 - 1) * dist.rotationSpreadDeg);
  const scale =
    Math.round(
      (dist.minScale + (dist.maxScale - dist.minScale) * (0.35 + rng() * 0.45)) * 100
    ) / 100;

  return {
    id,
    toppingId: topping.id,
    variantUrl: dist.variants[vIdx],
    seed,
    xPct: Math.round(xPct * 10) / 10,
    yPct: Math.round(yPct * 10) / 10,
    scale,
    rotationDeg,
    opacity: 1,
    zIndex,
  };
}
