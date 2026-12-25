export type MenuCategory = 'all' | 'live-seafood' | 'roast-classics' | 'appetizers-soups';

export type DishCenterpieceId = 'lobster' | 'grouper' | 'crab';

export type CompositionMode = 'complete' | 'layered';

export type InteractionToolMode = 'place' | 'sprinkle';

export type IngredientBehaviorType =
  | 'fine-seasoning'
  | 'minced-crumb'
  | 'sliced-ring'
  | 'linear-strip'
  | 'herb-leaf'
  | 'accent-flake';

export type ToppingCategory = 'all' | 'seasonings' | 'aromatics' | 'herbs' | 'accents';

export type ToppingId =
  | 'garlic-pepper'
  | 'crispy-garlic'
  | 'ginger-julienne'
  | 'scallion-curls'
  | 'chili-slices'
  | 'chili-threads'
  | 'coriander-sprig'
  | 'gold-leaf';

export type DiningMode = 'main-dining' | 'private-dining' | 'sangjit';

export interface RestaurantProfile {
  name: string;
  tagline: string;
  address: string;
  district: string;
  hours: string;
  phone: string;
  email: string;
  conceptNotice: string;
  heroImage: string;
  privateDiningImage: string;
}

export interface MenuItem {
  id: string;
  index: string;
  name: string;
  category: Exclude<MenuCategory, 'all'>;
  categoryLabel: string;
  description: string;
  preparationNote: string;
  pricingNote: string;
  image?: string;
  imageAlt?: string;
  customizableDishId?: DishCenterpieceId;
}

export interface IngredientDistributionConfig {
  behavior: IngredientBehaviorType;
  defaultTool: InteractionToolMode;
  allowSprinkle: boolean;
  /** Unique transparent photographic sprite PNGs sampled with controlled variation */
  variants: string[];
  /** Individual piece width as percentage of the stage */
  pieceWidthPct: number;
  minScale: number;
  maxScale: number;
  minOpacity: number;
  maxOpacity: number;
  /** Default sprinkle brush radius as percentage of stage width */
  defaultRadiusPct: number;
  /** Number of candidate particles generated per drag stamp at 1.0x density */
  particlesPerStamp: number;
  /** Minimum spacing (% of stage) between nearby pieces to prevent clumping */
  minSpacingPct: number;
  /** Maximum angular spread around base rotation (degrees) */
  rotationSpreadDeg: number;
  /** Align pieces naturally along the dish's dominant culinary flow direction */
  alignWithDishFlow: boolean;
  /** Subtle calibrated contact shadow */
  shadowCss: string;
}

export interface ToppingAssetConfig {
  id: ToppingId;
  name: string;
  shortLabel: string;
  category: Exclude<ToppingCategory, 'all'>;
  /** Swatch thumbnail PNG displayed inside the ingredient tray (never replaced with icons) */
  image: string;
  alt: string;
  note: string;
  distribution: IngredientDistributionConfig;
}

/** Single placed ingredient piece (Place mode — individually draggable, resizable, rotatable) */
export interface PlacedToppingLayer {
  id: string;
  toppingId: ToppingId;
  /** Exact sprite PNG selected deterministically when placed */
  variantUrl: string;
  seed: number;
  xPct: number;
  yPct: number;
  scale: number;
  rotationDeg: number;
  opacity: number;
  zIndex: number;
}

/** One deterministic particle inside a Sprinkle / Scatter pass */
export interface ScatterParticle {
  id: string;
  variantUrl: string;
  xPct: number;
  yPct: number;
  scale: number;
  rotationDeg: number;
  opacity: number;
}

/** Atomic Sprinkle / Scatter seasoning stroke with stored random seed for stability */
export interface ScatterStroke {
  id: string;
  toppingId: ToppingId;
  seed: number;
  density: number;
  radiusPct: number;
  zIndex: number;
  particles: ScatterParticle[];
}

export interface LayeredAssetBundle {
  plateImage: string;
  plateAlt: string;
  plateWidthPct: number;
  mainDishImage: string;
  mainDishAlt: string;
  mainDishWidthPct: number;
  mainDishOffsetXPct: number;
  mainDishOffsetYPct: number;
  sauceImage?: string;
}

export interface FoodMaskPolygon {
  id: string;
  label: string;
  /** Normalized 0..100 polygon vertices matching the dish's native aspect ratio */
  points: [number, number][];
}

export type FoodSurfaceMask =
  | {
      kind: 'polygons';
      surfaceLabel: string;
      polygons: FoodMaskPolygon[];
    }
  | {
      kind: 'alpha-image';
      surfaceLabel: string;
      image: string;
      widthPct: number;
      centerXPct: number;
      centerYPct: number;
      /** Alpha byte threshold (0..255) required to count as valid food surface */
      alphaThreshold: number;
    };

export interface FoodStudioDishConfig {
  id: DishCenterpieceId;
  name: string;
  shortLabel: string;
  subtitle: string;
  plateLabel: string;
  completePlatedImage: string;
  completePlatedAlt: string;
  /** Native aspect ratio of completePlatedImage so contour masks never drift */
  completeAspectClass: string;
  /** Dominant visual axis (degrees) used to align ginger strips & directional garnishes */
  foodFlowAngleDeg: number;
  completeFoodMask: FoodSurfaceMask;
  defaultMode: CompositionMode;
  layeredAssets?: LayeredAssetBundle;
  layeredFoodMask?: FoodSurfaceMask;
  allowedToppings: ToppingId[];
  defaultCompleteLayers: PlacedToppingLayer[];
  defaultLayeredLayers: PlacedToppingLayer[];
  verificationStatus: 'verified-hybrid' | 'complete-preview-only';
  verificationNote: string;
  pendingAssets: string[];
}

export interface DishCustomization {
  dishId: DishCenterpieceId;
  mode: CompositionMode;
  layers: PlacedToppingLayer[];
  strokes: ScatterStroke[];
}

export interface PrivateDiningSpace {
  id: DiningMode;
  label: string;
  capacity: string;
  setting: string;
  summary: string;
}

export interface ReservationDraft {
  id: string;
  referenceCode: string;
  diningMode: DiningMode;
  date: string;
  timeSlot: string;
  guests: number;
  fullName: string;
  phone: string;
  email: string;
  notes: string;
  attachedDish: DishCustomization | null;
  submittedAt: string;
}
