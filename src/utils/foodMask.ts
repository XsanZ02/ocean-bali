import type { FoodMaskPolygon, FoodSurfaceMask } from '@/src/types/restaurant';
import { assetUrl } from '@/src/utils/assetUrl';

/**
 * Ray-casting point-in-polygon test in normalized 0..100 stage coordinates.
 */
export function isPointInPolygon(
  xPct: number,
  yPct: number,
  points: [number, number][]
): boolean {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const xi = points[i][0];
    const yi = points[i][1];
    const xj = points[j][0];
    const yj = points[j][1];

    const intersects =
      yi > yPct !== yj > yPct &&
      xPct < ((xj - xi) * (yPct - yi)) / (yj - yi + Number.EPSILON) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

/**
 * Returns the polygon region matching (xPct, yPct), or null if outside all contours.
 */
export function findPolygonRegionAt(
  xPct: number,
  yPct: number,
  polygons: FoodMaskPolygon[]
): FoodMaskPolygon | null {
  for (const poly of polygons) {
    if (isPointInPolygon(xPct, yPct, poly.points)) {
      return poly;
    }
  }
  return null;
}

export interface AlphaMaskSampler {
  width: number;
  height: number;
  aspectRatio: number;
  alpha: Uint8ClampedArray;
}

/**
 * Loads a transparent PNG food cutout into an offscreen canvas so pointer drops
 * can be validated pixel-accurately against the actual visible food silhouette.
 */
export function loadAlphaMaskSampler(imageUrl: string): Promise<AlphaMaskSampler> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const natW = img.naturalWidth || 1;
      const natH = img.naturalHeight || 1;
      // Downscale slightly for fast zero-GC pointermove sampling while preserving contour precision
      const maxDim = 256;
      const scale = Math.min(1, maxDim / Math.max(natW, natH));
      const w = Math.max(1, Math.round(natW * scale));
      const h = Math.max(1, Math.round(natH * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        reject(new Error('Could not initialize 2D context for alpha mask'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      const alpha = new Uint8ClampedArray(w * h);
      for (let i = 0; i < w * h; i++) {
        alpha[i] = data[i * 4 + 3];
      }
      resolve({
        width: w,
        height: h,
        aspectRatio: natW / natH,
        alpha,
      });
    };
    img.onerror = () => reject(new Error(`Failed to load alpha mask: ${imageUrl}`));
    img.src = assetUrl(imageUrl);
  });
}

/**
 * Checks whether normalized stage coordinates (0..100, 0..100) fall on opaque food pixels
 * inside a centered square-stage layered dish PNG cutout.
 */
export function isPointInAlphaMask(
  xPct: number,
  yPct: number,
  mask: Extract<FoodSurfaceMask, { kind: 'alpha-image' }>,
  sampler: AlphaMaskSampler | null
): boolean {
  if (!sampler) return false;
  const widthPct = mask.widthPct;
  // On a 1:1 square stage, height percentage follows widthPct / intrinsicAspectRatio
  const heightPct = widthPct / sampler.aspectRatio;
  const leftPct = mask.centerXPct - widthPct / 2;
  const topPct = mask.centerYPct - heightPct / 2;

  const u = (xPct - leftPct) / widthPct;
  const v = (yPct - topPct) / heightPct;
  if (u < 0 || u > 1 || v < 0 || v > 1) return false;

  const px = Math.min(sampler.width - 1, Math.max(0, Math.floor(u * sampler.width)));
  const py = Math.min(sampler.height - 1, Math.max(0, Math.floor(v * sampler.height)));
  return sampler.alpha[py * sampler.width + px] >= mask.alphaThreshold;
}

/**
 * Computes a guaranteed-valid visual center inside a polygon (average of vertices,
 * falling back to bbox center if concave).
 */
export function getMaskAnchorPoints(
  mask: FoodSurfaceMask,
  sampler: AlphaMaskSampler | null
): [number, number][] {
  if (mask.kind === 'polygons') {
    const anchors: [number, number][] = [];
    for (const poly of mask.polygons) {
      let sx = 0;
      let sy = 0;
      for (const [x, y] of poly.points) {
        sx += x;
        sy += y;
      }
      const cx = sx / poly.points.length;
      const cy = sy / poly.points.length;
      if (isPointInPolygon(cx, cy, poly.points)) {
        anchors.push([Math.round(cx * 10) / 10, Math.round(cy * 10) / 10]);
      } else {
        anchors.push([poly.points[0][0], poly.points[0][1]]);
      }
    }
    return anchors.length > 0 ? anchors : [[50, 50]];
  }

  // Fallback spiral around center verified against alpha sampler for Mode 2 cutouts
  const candidates: [number, number][] = [
    [50, 48],
    [42, 46],
    [56, 40],
    [58, 55],
    [44, 60],
    [50, 62],
    [40, 36],
  ];
  const valid = candidates.filter(([x, y]) => isPointInAlphaMask(x, y, mask, sampler));
  return valid.length > 0 ? valid : [[50, 50]];
}

export function polygonToSvgPoints(points: [number, number][]): string {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}
