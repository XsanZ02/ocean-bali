import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Lock,
  RotateCcw,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import Reveal from '@/src/components/motion/Reveal';
import {
  FOOD_STUDIO_DISHES,
  STUDIO_TABLETOP_IMAGE,
  TOPPING_CATALOG,
  TOPPING_CATEGORIES,
  getDishConfig,
} from '@/src/data/foodStudio';
import {
  createSinglePlacedPiece,
  generateSprinkleStampParticles,
  getMaskRegionAt,
  isPointInsideFoodMask,
} from '@/src/utils/distributionEngine';
import { assetUrl } from '@/src/utils/assetUrl';
import {
  getMaskAnchorPoints,
  loadAlphaMaskSampler,
  polygonToSvgPoints,
  type AlphaMaskSampler,
} from '@/src/utils/foodMask';
import type {
  CompositionMode,
  DishCenterpieceId,
  DishCustomization,
  FoodSurfaceMask,
  InteractionToolMode,
  PlacedToppingLayer,
  ScatterStroke,
  ToppingCategory,
  ToppingId,
} from '@/src/types/restaurant';

interface FoodStudioProps {
  customization: DishCustomization;
  onChange: (next: DishCustomization) => void;
  onAttachToReservation: () => void;
}

type ActivePickup =
  | {
      source: 'palette';
      toppingId: ToppingId;
      pointerId: number;
      startX: number;
      startY: number;
      clientX: number;
      clientY: number;
      moved: boolean;
    }
  | {
      source: 'layer';
      layerId: string;
      toppingId: ToppingId;
      variantUrl: string;
      layerScale: number;
      layerRotationDeg: number;
      pointerId: number;
      startX: number;
      startY: number;
      clientX: number;
      clientY: number;
      moved: boolean;
    };

interface HoverTargetState {
  insideStage: boolean;
  isValid: boolean;
  regionId: string | null;
  regionLabel: string | null;
  xPct: number;
  yPct: number;
}

const MAX_HISTORY = 25;
const DRAG_THRESHOLD_PX = 5;
const SPRINKLE_STEP_PCT = 4.2;

function createUniqueId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function nextSeed(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
}

export default function FoodStudio({
  customization,
  onChange,
  onAttachToReservation,
}: FoodStudioProps) {
  const dish = getDishConfig(customization.dishId);
  const canUseLayered = Boolean(dish.layeredAssets && dish.layeredFoodMask);
  const effectiveMode: CompositionMode =
    customization.mode === 'layered' && canUseLayered ? 'layered' : 'complete';

  const activeMask: FoodSurfaceMask =
    effectiveMode === 'layered' && dish.layeredFoodMask
      ? dish.layeredFoodMask
      : dish.completeFoodMask;

  const stageAspectClass =
    effectiveMode === 'layered' ? 'aspect-square' : dish.completeAspectClass;

  const defaultIngredientId: ToppingId = dish.allowedToppings.includes('garlic-pepper')
    ? 'garlic-pepper'
    : dish.allowedToppings[0];

  const [category, setCategory] = useState<ToppingCategory>('all');
  const [selectedToppingId, setSelectedToppingId] = useState<ToppingId>(defaultIngredientId);
  const [toolMode, setToolMode] = useState<InteractionToolMode>(
    TOPPING_CATALOG[defaultIngredientId].distribution.defaultTool
  );
  const [sprinkleDensity, setSprinkleDensity] = useState<number>(1.0);
  const [sprinkleRadiusPct, setSprinkleRadiusPct] = useState<number>(
    TOPPING_CATALOG[defaultIngredientId].distribution.defaultRadiusPct
  );

  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [recentlyPlacedId, setRecentlyPlacedId] = useState<string | null>(null);
  const [history, setHistory] = useState<DishCustomization[]>([]);
  const [missingAssets, setMissingAssets] = useState<Record<string, boolean>>({});
  const [alphaSampler, setAlphaSampler] = useState<AlphaMaskSampler | null>(null);
  const [showTargetOutline, setShowTargetOutline] = useState(false);

  const [activePickup, setActivePickup] = useState<ActivePickup | null>(null);
  const [isSprinkling, setIsSprinkling] = useState(false);
  const [hoverTarget, setHoverTarget] = useState<HoverTargetState>({
    insideStage: false,
    isValid: false,
    regionId: null,
    regionLabel: null,
    xPct: 50,
    yPct: 50,
  });
  const [feedback, setFeedback] = useState<{
    tone: 'neutral' | 'rejected' | 'placed';
    text: string;
  } | null>(null);
  const [rejectedPulse, setRejectedPulse] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const rejectTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const alphaSamplerRef = useRef<AlphaMaskSampler | null>(null);
  const activeMaskRef = useRef<FoodSurfaceMask>(activeMask);
  const customizationRef = useRef<DishCustomization>(customization);
  const activeToolRef = useRef<InteractionToolMode>(toolMode);
  const pickupRef = useRef<ActivePickup | null>(null);
  const sprinkleSessionRef = useRef<{
    pointerId: number;
    strokeId: string;
    seed: number;
    toppingId: ToppingId;
    lastXPct: number;
    lastYPct: number;
    stampIndex: number;
    snapshot: DishCustomization;
    placedAny: boolean;
  } | null>(null);

  alphaSamplerRef.current = alphaSampler;
  activeMaskRef.current = activeMask;
  customizationRef.current = customization;
  pickupRef.current = activePickup;

  const selectedTopping =
    TOPPING_CATALOG[selectedToppingId] ?? TOPPING_CATALOG[dish.allowedToppings[0]];
  const canSprinkleSelected = selectedTopping.distribution.allowSprinkle;
  const effectiveTool: InteractionToolMode =
    toolMode === 'sprinkle' && canSprinkleSelected ? 'sprinkle' : 'place';
  activeToolRef.current = effectiveTool;

  // Ensure selected ingredient belongs to current dish when switching dishes
  useEffect(() => {
    if (!dish.allowedToppings.includes(selectedToppingId)) {
      const fallback = dish.allowedToppings[0];
      setSelectedToppingId(fallback);
      setToolMode(TOPPING_CATALOG[fallback].distribution.defaultTool);
      setSprinkleRadiusPct(TOPPING_CATALOG[fallback].distribution.defaultRadiusPct);
    }
  }, [dish.allowedToppings, selectedToppingId]);

  // Load real PNG alpha-channel mask whenever a dish uses an alpha-image mask (Mode 2)
  useEffect(() => {
    if (activeMask.kind !== 'alpha-image') {
      setAlphaSampler(null);
      return;
    }
    let cancelled = false;
    loadAlphaMaskSampler(activeMask.image)
      .then((sampler) => {
        if (!cancelled) setAlphaSampler(sampler);
      })
      .catch(() => {
        if (!cancelled) setAlphaSampler(null);
      });
    return () => {
      cancelled = true;
    };
  }, [activeMask]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (rejectTimerRef.current) window.clearTimeout(rejectTimerRef.current);
      if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
    };
  }, []);

  const showTransientFeedback = useCallback(
    (tone: 'neutral' | 'rejected' | 'placed', text: string, durationMs = 2400) => {
      setFeedback({ tone, text });
      setAnnouncement(text);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
      }, durationMs);
    },
    []
  );

  const triggerRejectFlash = useCallback(() => {
    setRejectedPulse(true);
    if (rejectTimerRef.current) window.clearTimeout(rejectTimerRef.current);
    rejectTimerRef.current = window.setTimeout(() => {
      setRejectedPulse(false);
    }, 300);
  }, []);

  const triggerSettle = useCallback((id: string) => {
    setRecentlyPlacedId(id);
    if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
    settleTimerRef.current = window.setTimeout(() => {
      setRecentlyPlacedId(null);
    }, 220);
  }, []);

  const evaluatePoint = useCallback((clientX: number, clientY: number): HoverTargetState => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) {
      return {
        insideStage: false,
        isValid: false,
        regionId: null,
        regionLabel: null,
        xPct: 50,
        yPct: 50,
      };
    }
    const xPct = ((clientX - rect.left) / rect.width) * 100;
    const yPct = ((clientY - rect.top) / rect.height) * 100;
    const insideStage = xPct >= 0 && xPct <= 100 && yPct >= 0 && yPct <= 100;
    if (!insideStage) {
      return {
        insideStage: false,
        isValid: false,
        regionId: null,
        regionLabel: null,
        xPct,
        yPct,
      };
    }
    const region = getMaskRegionAt(
      xPct,
      yPct,
      activeMaskRef.current,
      alphaSamplerRef.current
    );
    return {
      insideStage: true,
      isValid: Boolean(region),
      regionId: region?.id ?? null,
      regionLabel: region?.label ?? null,
      xPct,
      yPct,
    };
  }, []);

  const pushHistory = useCallback((snapshot: DishCustomization) => {
    setHistory((prev) => [...prev.slice(-(MAX_HISTORY - 1)), snapshot]);
  }, []);

  const markAssetMissing = useCallback((path: string) => {
    setMissingAssets((prev) => (prev[path] ? prev : { ...prev, [path]: true }));
  }, []);

  const commitChange = useCallback(
    (next: DishCustomization, message?: string) => {
      pushHistory(customizationRef.current);
      onChange(next);
      if (message) setAnnouncement(message);
    },
    [onChange, pushHistory]
  );

  // Stamp real particles along a Sprinkle drag path strictly inside the active food contour mask
  const stampSprinkleAt = useCallback(
    (xPct: number, yPct: number, strokeAngleDeg?: number) => {
      const session = sprinkleSessionRef.current;
      if (!session) return;
      const latest = customizationRef.current;
      const topping = TOPPING_CATALOG[session.toppingId];
      if (!topping) return;

      const existingPoints = [
        ...latest.layers.map((l) => ({ xPct: l.xPct, yPct: l.yPct })),
        ...latest.strokes
          .filter((s) => s.toppingId === session.toppingId)
          .flatMap((s) => s.particles.map((p) => ({ xPct: p.xPct, yPct: p.yPct }))),
      ];

      const stampSeed = (session.seed + session.stampIndex * 7919) >>> 0;
      const existingStroke = latest.strokes.find((s) => s.id === session.strokeId);
      const seqOffset = existingStroke?.particles.length ?? 0;

      const newParticles = generateSprinkleStampParticles({
        topping,
        centerXPct: xPct,
        centerYPct: yPct,
        radiusPct: sprinkleRadiusPct,
        density: sprinkleDensity,
        foodFlowAngleDeg: dish.foodFlowAngleDeg,
        strokeAngleDeg,
        mask: activeMaskRef.current,
        alphaSampler: alphaSamplerRef.current,
        existingPoints,
        seed: stampSeed,
        strokeId: session.strokeId,
        sequenceOffset: seqOffset,
      });

      session.stampIndex += 1;
      if (newParticles.length === 0) return;

      session.placedAny = true;
      let nextStrokes: ScatterStroke[];
      if (existingStroke) {
        nextStrokes = latest.strokes.map((s) =>
          s.id === session.strokeId
            ? { ...s, particles: [...s.particles, ...newParticles] }
            : s
        );
      } else {
        const maxZ = Math.max(
          0,
          ...latest.strokes.map((s) => s.zIndex),
          ...latest.layers.map((l) => l.zIndex)
        );
        nextStrokes = [
          ...latest.strokes,
          {
            id: session.strokeId,
            toppingId: session.toppingId,
            seed: session.seed,
            density: sprinkleDensity,
            radiusPct: sprinkleRadiusPct,
            zIndex: maxZ + 1,
            particles: newParticles,
          },
        ];
      }

      const nextState = { ...latest, strokes: nextStrokes };
      customizationRef.current = nextState;
      onChange(nextState);
    },
    [sprinkleRadiusPct, sprinkleDensity, dish.foodFlowAngleDeg, onChange]
  );

  // Unified global Pointer Events for Place pickup & existing layer repositioning
  useEffect(() => {
    if (!activePickup) return;

    const onPointerMove = (event: PointerEvent) => {
      const current = pickupRef.current;
      if (!current || event.pointerId !== current.pointerId) return;

      const dist = Math.hypot(
        event.clientX - current.startX,
        event.clientY - current.startY
      );
      const moved = current.moved || dist >= DRAG_THRESHOLD_PX;

      setActivePickup({
        ...current,
        clientX: event.clientX,
        clientY: event.clientY,
        moved,
      });
      setHoverTarget(evaluatePoint(event.clientX, event.clientY));
    };

    const onPointerUp = (event: PointerEvent) => {
      const current = pickupRef.current;
      if (!current || event.pointerId !== current.pointerId) return;

      const target = evaluatePoint(event.clientX, event.clientY);
      const mask = activeMaskRef.current;
      const latest = customizationRef.current;
      const topping = TOPPING_CATALOG[current.toppingId];

      setActivePickup(null);
      setHoverTarget({
        insideStage: false,
        isValid: false,
        regionId: null,
        regionLabel: null,
        xPct: 50,
        yPct: 50,
      });

      if (current.source === 'palette') {
        if (!current.moved) {
          // Simple click selects ingredient cleanly and sets its natural culinary mode
          setSelectedToppingId(current.toppingId);
          setToolMode(topping.distribution.defaultTool);
          setSprinkleRadiusPct(topping.distribution.defaultRadiusPct);
          showTransientFeedback(
            'neutral',
            topping.distribution.defaultTool === 'sprinkle'
              ? `Drag across the ${mask.surfaceLabel} to sprinkle ${topping.shortLabel}.`
              : `Drag ${topping.shortLabel} directly onto the ${mask.surfaceLabel}.`,
            2400
          );
          return;
        }
        if (target.isValid) {
          const seed = nextSeed();
          const currentTool = activeToolRef.current;
          if (currentTool === 'sprinkle' && topping.distribution.allowSprinkle) {
            // Dropped in Sprinkle mode: create an immediate natural scatter burst at drop spot!
            const strokeId = createUniqueId('str');
            const existingPoints = [
              ...latest.layers.map((l) => ({ xPct: l.xPct, yPct: l.yPct })),
              ...latest.strokes
                .filter((s) => s.toppingId === current.toppingId)
                .flatMap((s) => s.particles.map((p) => ({ xPct: p.xPct, yPct: p.yPct }))),
            ];
            const particles = generateSprinkleStampParticles({
              topping,
              centerXPct: target.xPct,
              centerYPct: target.yPct,
              radiusPct: sprinkleRadiusPct,
              density: sprinkleDensity * 1.25,
              foodFlowAngleDeg: dish.foodFlowAngleDeg,
              mask,
              alphaSampler: alphaSamplerRef.current,
              existingPoints,
              seed,
              strokeId,
              sequenceOffset: 0,
            });
            if (particles.length > 0) {
              const maxZ = Math.max(
                0,
                ...latest.strokes.map((s) => s.zIndex),
                ...latest.layers.map((l) => l.zIndex)
              );
              const newStroke: ScatterStroke = {
                id: strokeId,
                toppingId: current.toppingId,
                seed,
                density: sprinkleDensity,
                radiusPct: sprinkleRadiusPct,
                zIndex: maxZ + 1,
                particles,
              };
              commitChange(
                { ...latest, strokes: [...latest.strokes, newStroke] },
                `Sprinkled ${particles.length} pieces of ${topping.shortLabel}.`
              );
              showTransientFeedback(
                'placed',
                `Sprinkled ${particles.length} pieces onto ${target.regionLabel ?? mask.surfaceLabel}.`,
                1800
              );
            }
          } else {
            const maxZ = Math.max(
              0,
              ...latest.layers.map((l) => l.zIndex),
              ...latest.strokes.map((s) => s.zIndex)
            );
            const newLayer = createSinglePlacedPiece({
              id: createUniqueId('lyr'),
              topping,
              xPct: target.xPct,
              yPct: target.yPct,
              foodFlowAngleDeg: dish.foodFlowAngleDeg,
              seed,
              zIndex: maxZ + 1,
              existingCount: latest.layers.filter((l) => l.toppingId === current.toppingId).length,
            });
            setSelectedLayerId(newLayer.id);
            triggerSettle(newLayer.id);
            commitChange(
              { ...latest, layers: [...latest.layers, newLayer] },
              `Placed ${topping.name} on ${target.regionLabel ?? mask.surfaceLabel}.`
            );
            showTransientFeedback(
              'placed',
              `Placed ${topping.shortLabel} on ${target.regionLabel ?? mask.surfaceLabel}.`,
              1800
            );
          }
        } else {
          triggerRejectFlash();
          showTransientFeedback(
            'rejected',
            `Drop rejected — release directly onto the ${mask.surfaceLabel}.`,
            2600
          );
        }
        return;
      }

      // Repositioning existing placed single piece
      if (!current.moved) {
        setSelectedLayerId(current.layerId);
        return;
      }
      if (target.isValid) {
        const nextX = Math.round(target.xPct * 10) / 10;
        const nextY = Math.round(target.yPct * 10) / 10;
        triggerSettle(current.layerId);
        commitChange(
          {
            ...latest,
            layers: latest.layers.map((layer) =>
              layer.id === current.layerId
                ? { ...layer, xPct: nextX, yPct: nextY }
                : layer
            ),
          },
          `Moved ${topping.name} on ${target.regionLabel ?? mask.surfaceLabel}.`
        );
      } else {
        triggerRejectFlash();
        showTransientFeedback(
          'rejected',
          `Kept on ${mask.surfaceLabel} — garnishes must rest on the food.`,
          2400
        );
      }
    };

    const onPointerCancel = (event: PointerEvent) => {
      const current = pickupRef.current;
      if (!current || event.pointerId !== current.pointerId) return;
      setActivePickup(null);
      setHoverTarget({
        insideStage: false,
        isValid: false,
        regionId: null,
        regionLabel: null,
        xPct: 50,
        yPct: 50,
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [
    activePickup,
    evaluatePoint,
    effectiveTool,
    sprinkleRadiusPct,
    sprinkleDensity,
    dish.foodFlowAngleDeg,
    commitChange,
    showTransientFeedback,
    triggerRejectFlash,
    triggerSettle,
  ]);

  // Live brush-dragging inside Sprinkle mode on the stage
  const handleStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (effectiveTool !== 'sprinkle' || !canSprinkleSelected) {
      setSelectedLayerId(null);
      return;
    }
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    const pt = evaluatePoint(event.clientX, event.clientY);
    setHoverTarget(pt);
    setSelectedLayerId(null);

    if (!pt.isValid) {
      triggerRejectFlash();
      showTransientFeedback(
        'rejected',
        `Sprinkle directly over the ${activeMask.surfaceLabel}.`,
        2200
      );
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    sprinkleSessionRef.current = {
      pointerId: event.pointerId,
      strokeId: createUniqueId('str'),
      seed: nextSeed(),
      toppingId: selectedToppingId,
      lastXPct: pt.xPct,
      lastYPct: pt.yPct,
      stampIndex: 0,
      snapshot: customizationRef.current,
      placedAny: false,
    };
    setIsSprinkling(true);
    stampSprinkleAt(pt.xPct, pt.yPct, undefined);
  };

  const handleStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const pt = evaluatePoint(event.clientX, event.clientY);
    setHoverTarget(pt);

    const session = sprinkleSessionRef.current;
    if (!session || session.pointerId !== event.pointerId) return;

    const dist = Math.hypot(pt.xPct - session.lastXPct, pt.yPct - session.lastYPct);
    if (dist >= SPRINKLE_STEP_PCT) {
      const strokeAngleDeg =
        (Math.atan2(pt.yPct - session.lastYPct, pt.xPct - session.lastXPct) * 180) /
        Math.PI;
      session.lastXPct = pt.xPct;
      session.lastYPct = pt.yPct;
      stampSprinkleAt(pt.xPct, pt.yPct, strokeAngleDeg);
    }
  };

  const handleStagePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const session = sprinkleSessionRef.current;
    if (!session || session.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (session.placedAny) {
      pushHistory(session.snapshot);
      const topping = TOPPING_CATALOG[session.toppingId];
      const stroke = customizationRef.current.strokes.find((s) => s.id === session.strokeId);
      const count = stroke?.particles.length ?? 0;
      setAnnouncement(`Sprinkled ${count} pieces of ${topping.name}.`);
    }
    sprinkleSessionRef.current = null;
    setIsSprinkling(false);
  };

  const handleStagePointerLeave = () => {
    if (!isSprinkling && !activePickup) {
      setHoverTarget((prev) => ({ ...prev, insideStage: false, isValid: false, regionId: null }));
    }
  };

  const handleSelectDish = useCallback(
    (dishId: DishCenterpieceId) => {
      if (dishId === customization.dishId) return;
      const target = getDishConfig(dishId);
      setSelectedLayerId(null);
      setCategory('all');
      setFeedback(null);
      commitChange(
        {
          dishId,
          mode: target.defaultMode,
          layers: target.defaultCompleteLayers.map((l) => ({ ...l })),
          strokes: [],
        },
        `Loaded ${target.name}. Target surface: ${target.completeFoodMask.surfaceLabel}.`
      );
    },
    [customization.dishId, commitChange]
  );

  const handleSwitchMode = useCallback(
    (nextMode: CompositionMode) => {
      if (nextMode === effectiveMode) return;
      if (nextMode === 'layered' && !dish.layeredAssets) return;
      setSelectedLayerId(null);
      setFeedback(null);
      const nextLayers =
        nextMode === 'layered'
          ? dish.defaultLayeredLayers.map((l) => ({ ...l }))
          : dish.defaultCompleteLayers.map((l) => ({ ...l }));

      commitChange(
        {
          dishId: customization.dishId,
          mode: nextMode,
          layers: nextLayers,
          strokes: [],
        },
        nextMode === 'layered'
          ? `Switched to Layered Composition for ${dish.shortLabel}.`
          : `Switched to Complete Plated Photo for ${dish.shortLabel}.`
      );
    },
    [effectiveMode, dish, customization.dishId, commitChange]
  );

  const handlePalettePointerDown = (
    event: ReactPointerEvent<HTMLButtonElement>,
    toppingId: ToppingId
  ) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    const meta = TOPPING_CATALOG[toppingId];
    setSelectedToppingId(toppingId);
    setToolMode(meta.distribution.defaultTool);
    setSprinkleRadiusPct(meta.distribution.defaultRadiusPct);
    setSelectedLayerId(null);
    setFeedback(null);
    setActivePickup({
      source: 'palette',
      toppingId,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      clientX: event.clientX,
      clientY: event.clientY,
      moved: false,
    });
    setHoverTarget(evaluatePoint(event.clientX, event.clientY));
  };

  // Accessible keyboard activation places or sprinkles deterministically onto valid food anchors
  const handlePaletteKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    toppingId: ToppingId
  ) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    const topping = TOPPING_CATALOG[toppingId];
    const anchors = getMaskAnchorPoints(activeMask, alphaSampler);
    const pt = anchors[(customization.layers.length + customization.strokes.length) % anchors.length];
    const seed = nextSeed();

    if (topping.distribution.defaultTool === 'sprinkle' && topping.distribution.allowSprinkle) {
      const strokeId = createUniqueId('str');
      const particles = generateSprinkleStampParticles({
        topping,
        centerXPct: pt[0],
        centerYPct: pt[1],
        radiusPct: sprinkleRadiusPct,
        density: sprinkleDensity * 1.4,
        foodFlowAngleDeg: dish.foodFlowAngleDeg,
        mask: activeMask,
        alphaSampler,
        existingPoints: [],
        seed,
        strokeId,
        sequenceOffset: 0,
      });
      if (particles.length > 0) {
        const maxZ = Math.max(
          0,
          ...customization.strokes.map((s) => s.zIndex),
          ...customization.layers.map((l) => l.zIndex)
        );
        commitChange(
          {
            ...customization,
            strokes: [
              ...customization.strokes,
              {
                id: strokeId,
                toppingId,
                seed,
                density: sprinkleDensity,
                radiusPct: sprinkleRadiusPct,
                zIndex: maxZ + 1,
                particles,
              },
            ],
          },
          `Sprinkled ${particles.length} pieces of ${topping.name}.`
        );
      }
      return;
    }

    const maxZ = Math.max(
      0,
      ...customization.layers.map((l) => l.zIndex),
      ...customization.strokes.map((s) => s.zIndex)
    );
    const newLayer = createSinglePlacedPiece({
      id: createUniqueId('lyr'),
      topping,
      xPct: pt[0],
      yPct: pt[1],
      foodFlowAngleDeg: dish.foodFlowAngleDeg,
      seed,
      zIndex: maxZ + 1,
      existingCount: customization.layers.filter((l) => l.toppingId === toppingId).length,
    });
    setSelectedLayerId(newLayer.id);
    triggerSettle(newLayer.id);
    commitChange(
      { ...customization, layers: [...customization.layers, newLayer] },
      `Placed ${topping.name} on ${activeMask.surfaceLabel}.`
    );
  };

  const handleLayerPointerDown = (
    event: ReactPointerEvent<HTMLButtonElement>,
    layer: PlacedToppingLayer
  ) => {
    if (effectiveTool === 'sprinkle' && canSprinkleSelected) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.stopPropagation();
    event.preventDefault();
    setSelectedLayerId(layer.id);
    setFeedback(null);
    setActivePickup({
      source: 'layer',
      layerId: layer.id,
      toppingId: layer.toppingId,
      variantUrl: layer.variantUrl,
      layerScale: layer.scale,
      layerRotationDeg: layer.rotationDeg,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      clientX: event.clientX,
      clientY: event.clientY,
      moved: false,
    });
    setHoverTarget(evaluatePoint(event.clientX, event.clientY));
  };

  const removeLayer = useCallback(
    (layerId: string) => {
      const target = customization.layers.find((l) => l.id === layerId);
      if (!target) return;
      const meta = TOPPING_CATALOG[target.toppingId];
      setSelectedLayerId((prev) => (prev === layerId ? null : prev));
      commitChange(
        {
          ...customization,
          layers: customization.layers.filter((l) => l.id !== layerId),
        },
        `Removed ${meta?.name ?? 'garnish'}.`
      );
    },
    [customization, commitChange]
  );

  const removeStroke = useCallback(
    (strokeId: string) => {
      const target = customization.strokes.find((s) => s.id === strokeId);
      if (!target) return;
      const meta = TOPPING_CATALOG[target.toppingId];
      commitChange(
        {
          ...customization,
          strokes: customization.strokes.filter((s) => s.id !== strokeId),
        },
        `Removed ${meta?.shortLabel ?? 'seasoning'} pass.`
      );
    },
    [customization, commitChange]
  );

  const updateLayerProp = useCallback(
    (layerId: string, patch: Partial<PlacedToppingLayer>) => {
      onChange({
        ...customization,
        layers: customization.layers.map((layer) =>
          layer.id === layerId ? { ...layer, ...patch } : layer
        ),
      });
    },
    [customization, onChange]
  );

  const reorderLayer = useCallback(
    (layerId: string, direction: 'forward' | 'backward') => {
      const ordered = [...customization.layers].sort((a, b) => a.zIndex - b.zIndex);
      const idx = ordered.findIndex((l) => l.id === layerId);
      if (idx === -1) return;
      const swapIdx = direction === 'forward' ? idx + 1 : idx - 1;
      if (swapIdx < 0 || swapIdx >= ordered.length) return;

      const copy = [...ordered];
      const [moved] = copy.splice(idx, 1);
      copy.splice(swapIdx, 0, moved);
      const reindexed = copy.map((layer, index) => ({ ...layer, zIndex: index + 1 }));

      commitChange(
        { ...customization, layers: reindexed },
        direction === 'forward' ? 'Brought piece forward.' : 'Sent piece backward.'
      );
    },
    [customization, commitChange]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    onChange(prev);
    if (selectedLayerId && !prev.layers.some((l) => l.id === selectedLayerId)) {
      setSelectedLayerId(null);
    }
    setAnnouncement('Undid last plating action.');
  }, [history, onChange, selectedLayerId]);

  const handleClearAll = useCallback(() => {
    if (customization.layers.length === 0 && customization.strokes.length === 0) return;
    setSelectedLayerId(null);
    commitChange(
      { ...customization, layers: [], strokes: [] },
      'Cleared all added ingredients.'
    );
  }, [customization, commitChange]);

  const handleReset = useCallback(() => {
    const defaults =
      effectiveMode === 'layered'
        ? dish.defaultLayeredLayers.map((l) => ({ ...l }))
        : dish.defaultCompleteLayers.map((l) => ({ ...l }));
    setSelectedLayerId(null);
    commitChange(
      { dishId: dish.id, mode: effectiveMode, layers: defaults, strokes: [] },
      `Reset ${dish.shortLabel} to its original composition.`
    );
  }, [effectiveMode, dish, commitChange]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isFormElement =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isFormElement) return;

      if (event.key === 'Escape' && selectedLayerId) {
        setSelectedLayerId(null);
      } else if (
        (event.key === 'Delete' || event.key === 'Backspace') &&
        selectedLayerId
      ) {
        event.preventDefault();
        removeLayer(selectedLayerId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedLayerId, removeLayer]);

  const sortedLayers = useMemo(
    () => [...customization.layers].sort((a, b) => a.zIndex - b.zIndex),
    [customization.layers]
  );

  const selectedLayer = useMemo(
    () => customization.layers.find((layer) => layer.id === selectedLayerId) ?? null,
    [customization.layers, selectedLayerId]
  );
  const selectedLayerMeta = selectedLayer
    ? TOPPING_CATALOG[selectedLayer.toppingId]
    : null;
  const selectedSortedIndex = selectedLayer
    ? sortedLayers.findIndex((l) => l.id === selectedLayer.id)
    : -1;

  const availableToppings = useMemo(() => {
    const allowedSet = new Set(dish.allowedToppings);
    return Object.values(TOPPING_CATALOG).filter(
      (item) =>
        allowedSet.has(item.id) && (category === 'all' || item.category === category)
    );
  }, [dish.allowedToppings, category]);

  const totalSprinkledCount = useMemo(
    () => customization.strokes.reduce((sum, s) => sum + s.particles.length, 0),
    [customization.strokes]
  );

  const missingComplete = missingAssets[dish.completePlatedImage];
  const missingPlate =
    dish.layeredAssets && missingAssets[dish.layeredAssets.plateImage];
  const missingMainDish =
    dish.layeredAssets && missingAssets[dish.layeredAssets.mainDishImage];

  const isDraggingPickup = Boolean(activePickup && activePickup.moved);
  const showMaskOverlay = isDraggingPickup || isSprinkling || showTargetOutline;
  const showSprinkleReticle =
    effectiveTool === 'sprinkle' &&
    canSprinkleSelected &&
    !activePickup &&
    hoverTarget.insideStage;

  const floatingVariantUrl = activePickup
    ? activePickup.source === 'layer'
      ? activePickup.variantUrl
      : TOPPING_CATALOG[activePickup.toppingId].image
    : null;
  const floatingMeta = activePickup ? TOPPING_CATALOG[activePickup.toppingId] : null;
  const floatingSizePx = useMemo(() => {
    if (!floatingMeta || !activePickup) return 52;
    const stageWidth = stageRef.current?.getBoundingClientRect().width ?? 540;
    const pct =
      activePickup.source === 'layer'
        ? floatingMeta.distribution.pieceWidthPct * activePickup.layerScale
        : Math.max(6.5, floatingMeta.distribution.pieceWidthPct);
    return Math.round(Math.min(118, Math.max(38, (stageWidth * pct) / 100)));
  }, [floatingMeta, activePickup]);

  return (
    <section
      id="atelier"
      aria-labelledby="food-studio-heading"
      className="relative bg-canvas py-20 lg:py-28"
    >
      <Reveal variant="rule" className="absolute top-0 right-0 left-0 h-px bg-hairline" />

      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        {/* Section header & dish selector */}
        <div className="flex flex-col gap-8 border-b border-hairline pb-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal variant="fade-up" className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.08em] text-brass">
              02 · Food Studio
            </p>
            <h2
              id="food-studio-heading"
              className="mt-3 font-display text-3xl font-normal tracking-tight text-ivory sm:text-4xl lg:text-5xl"
            >
              Season &amp; Finish on the Dish
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-sand sm:text-base">
              Place individual ginger strips, chili rings, or coriander leaves by hand—or
              brush garlic pepper, minced garlic, and sliced scallions across the actual
              fish, lobster meat, or crab shell.
            </p>
          </Reveal>

          <Reveal variant="fade" delayMs={140}>
            <div
              role="tablist"
              aria-label="Choose signature dish"
              className="flex flex-wrap items-center gap-1.5 border border-hairline-subtle bg-surface p-1"
            >
              {FOOD_STUDIO_DISHES.map((item) => {
                const active = item.id === dish.id;
                return (
                  <button
                    key={item.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => handleSelectDish(item.id)}
                    className={`cursor-pointer whitespace-nowrap shrink-0 px-3.5 py-2 text-xs font-medium transition-[background-color,color] duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      active ? 'bg-brass text-canvas' : 'text-sand hover:text-ivory'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>

        {/* Hybrid composition mode bar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Composition mode"
            className="inline-flex w-fit items-center border border-hairline-subtle bg-surface p-1"
          >
            <button
              type="button"
              onClick={() => handleSwitchMode('complete')}
              aria-pressed={effectiveMode === 'complete'}
              className={`cursor-pointer whitespace-nowrap shrink-0 px-3.5 py-1.5 text-xs font-medium transition-colors ${
                effectiveMode === 'complete'
                  ? 'bg-surface-elevated text-ivory ring-1 ring-inset ring-brass/60'
                  : 'text-sand hover:text-ivory'
              }`}
            >
              Complete Plated Photo
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('layered')}
              aria-pressed={effectiveMode === 'layered'}
              disabled={!canUseLayered}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-3.5 py-1.5 text-xs font-medium transition-colors ${
                !canUseLayered
                  ? 'cursor-not-allowed text-sand-dim'
                  : effectiveMode === 'layered'
                    ? 'cursor-pointer bg-surface-elevated text-ivory ring-1 ring-inset ring-brass/60'
                    : 'cursor-pointer text-sand hover:text-ivory'
              }`}
            >
              {!canUseLayered && <Lock className="h-3 w-3" aria-hidden="true" />}
              Layered Composition
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTargetOutline((prev) => !prev)}
            aria-pressed={showTargetOutline}
            className="inline-flex w-fit cursor-pointer items-center gap-1.5 whitespace-nowrap border border-hairline-subtle bg-surface px-3 py-1.5 text-xs text-sand transition-colors hover:border-brass hover:text-ivory"
          >
            {showTargetOutline ? (
              <EyeOff className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
            )}
            {showTargetOutline ? 'Hide Food Target' : 'Show Food Target'}
          </button>
        </div>

        {/* Main Studio Grid */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Composition Stage */}
          <div className="lg:col-span-7">
            <div
              ref={stageRef}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              onPointerLeave={handleStagePointerLeave}
              role="region"
              aria-label={`${dish.name} plating surface. ${
                effectiveTool === 'sprinkle'
                  ? `Press and drag over the ${activeMask.surfaceLabel} to sprinkle ${selectedTopping.name}.`
                  : `Drag ingredients directly onto the ${activeMask.surfaceLabel}.`
              }`}
              style={{
                touchAction: effectiveTool === 'sprinkle' ? 'none' : 'auto',
              }}
              className={`relative w-full overflow-hidden border bg-[#111513] select-none transition-colors duration-200 ${stageAspectClass} ${
                effectiveTool === 'sprinkle' && canSprinkleSelected
                  ? 'cursor-crosshair'
                  : 'cursor-default'
              } ${
                rejectedPulse
                  ? 'border-[#b85a43]'
                  : (isDraggingPickup || isSprinkling) && hoverTarget.isValid
                    ? 'border-brass'
                    : 'border-hairline'
              }`}
            >
              {/* Dark basalt & jade tabletop backdrop */}
              <img
                src={assetUrl(STUDIO_TABLETOP_IMAGE)}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(9,10,9,0.58)_100%)]"
              />

              {/* MODE 1: Complete Plated Food Photography */}
              {effectiveMode === 'complete' &&
                (missingComplete ? (
                  <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-8 text-center">
                    <p className="font-display text-2xl text-ivory">
                      Dish Photograph Unavailable
                    </p>
                    <p className="mt-2 max-w-sm text-xs leading-relaxed text-sand">
                      Missing asset path:{' '}
                      <code className="text-brass">{dish.completePlatedImage}</code>
                    </p>
                  </div>
                ) : (
                  <img
                    key={`complete-${dish.id}`}
                    src={assetUrl(dish.completePlatedImage)}
                    alt={dish.completePlatedAlt}
                    draggable={false}
                    onError={() => markAssetMissing(dish.completePlatedImage)}
                    className="animate-studio-crossfade pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                  />
                ))}

              {/* MODE 2: Layered Food Composition (verified dishes only) */}
              {effectiveMode === 'layered' && dish.layeredAssets && (
                <div
                  key={`layered-${dish.id}`}
                  className="animate-studio-crossfade pointer-events-none absolute inset-0 z-10"
                >
                  {missingPlate ? (
                    <div className="absolute inset-0 z-10 flex items-center justify-center px-6 text-center text-xs text-sand">
                      Missing plate cutout:{' '}
                      <code className="ml-1 text-brass">{dish.layeredAssets.plateImage}</code>
                    </div>
                  ) : (
                    <img
                      src={assetUrl(dish.layeredAssets.plateImage)}
                      alt={dish.layeredAssets.plateAlt}
                      draggable={false}
                      onError={() => markAssetMissing(dish.layeredAssets!.plateImage)}
                      style={{
                        width: `${dish.layeredAssets.plateWidthPct}%`,
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        filter: 'drop-shadow(0 18px 34px rgba(0, 0, 0, 0.72))',
                      }}
                      className="pointer-events-none absolute z-10 aspect-square h-auto object-contain"
                    />
                  )}

                  {missingMainDish ? (
                    <div className="absolute inset-0 z-20 flex items-center justify-center px-6 text-center text-xs text-sand">
                      Missing dish cutout:{' '}
                      <code className="ml-1 text-brass">
                        {dish.layeredAssets.mainDishImage}
                      </code>
                    </div>
                  ) : (
                    <img
                      src={assetUrl(dish.layeredAssets.mainDishImage)}
                      alt={dish.layeredAssets.mainDishAlt}
                      draggable={false}
                      onError={() => markAssetMissing(dish.layeredAssets!.mainDishImage)}
                      style={{
                        width: `${dish.layeredAssets.mainDishWidthPct}%`,
                        left: `${dish.layeredAssets.mainDishOffsetXPct}%`,
                        top: `${dish.layeredAssets.mainDishOffsetYPct}%`,
                        transform: 'translate(-50%, -50%)',
                        filter: 'drop-shadow(6px 12px 18px rgba(0, 0, 0, 0.58))',
                      }}
                      className="pointer-events-none absolute z-20 h-auto object-contain"
                    />
                  )}
                </div>
              )}

              {/* Subtle Food-Surface Contour Highlight (only during drag/sprinkle/toggle) */}
              {showMaskOverlay && activeMask.kind === 'polygons' && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[26] h-full w-full"
                >
                  {activeMask.polygons.map((poly) => {
                    const isHoveredRegion =
                      (isDraggingPickup || isSprinkling) &&
                      hoverTarget.regionId === poly.id;
                    return (
                      <polygon
                        key={poly.id}
                        points={polygonToSvgPoints(poly.points)}
                        fill={
                          isHoveredRegion
                            ? 'rgba(210, 175, 95, 0.16)'
                            : 'rgba(198, 162, 95, 0.06)'
                        }
                        stroke={
                          isHoveredRegion
                            ? 'rgba(235, 205, 138, 0.85)'
                            : 'rgba(198, 162, 95, 0.45)'
                        }
                        strokeWidth={isHoveredRegion ? 0.5 : 0.34}
                        strokeDasharray={isHoveredRegion ? undefined : '1.4 1.1'}
                      />
                    );
                  })}
                </svg>
              )}

              {showMaskOverlay && activeMask.kind === 'alpha-image' && (
                <div
                  aria-hidden="true"
                  style={{
                    width: `${activeMask.widthPct}%`,
                    aspectRatio: alphaSampler
                      ? `${alphaSampler.aspectRatio}`
                      : '672 / 720',
                    left: `${activeMask.centerXPct}%`,
                    top: `${activeMask.centerYPct}%`,
                    transform: 'translate(-50%, -50%)',
                    WebkitMaskImage: `url(${assetUrl(activeMask.image)})`,
                    maskImage: `url(${assetUrl(activeMask.image)})`,
                    WebkitMaskSize: '100% 100%',
                    maskSize: '100% 100%',
                    WebkitMaskRepeat: 'no-repeat',
                    maskRepeat: 'no-repeat',
                    backgroundColor:
                      (isDraggingPickup || isSprinkling) && hoverTarget.isValid
                        ? 'rgba(226, 196, 130, 0.24)'
                        : 'rgba(198, 162, 95, 0.12)',
                  }}
                  className="pointer-events-none absolute z-[26]"
                />
              )}

              {/* Seeded Sprinkled Particle Strokes (real tiny transparent food PNGs) */}
              {customization.strokes.map((stroke) => {
                const meta = TOPPING_CATALOG[stroke.toppingId];
                if (!meta) return null;
                return (
                  <div
                    key={stroke.id}
                    aria-hidden="true"
                    style={{ zIndex: 28 + stroke.zIndex }}
                    className="pointer-events-none absolute inset-0"
                  >
                    {stroke.particles.map((particle) => (
                      <img
                        key={particle.id}
                        src={assetUrl(particle.variantUrl)}
                        alt=""
                        draggable={false}
                        style={{
                          left: `${particle.xPct}%`,
                          top: `${particle.yPct}%`,
                          width: `${meta.distribution.pieceWidthPct}%`,
                          opacity: particle.opacity,
                          transform: `translate(-50%, -50%) rotate(${particle.rotationDeg}deg) scale(${particle.scale})`,
                          filter: meta.distribution.shadowCss,
                        }}
                        className="animate-grain-in pointer-events-none absolute h-auto object-contain"
                      />
                    ))}
                  </div>
                );
              })}

              {/* Individually Placed Ingredient Pieces (draggable, resizable, rotatable) */}
              {sortedLayers.map((layer) => {
                const meta = TOPPING_CATALOG[layer.toppingId];
                if (!meta) return null;
                const isSelected = layer.id === selectedLayerId;
                const isBeingDragged =
                  activePickup?.source === 'layer' &&
                  activePickup.layerId === layer.id &&
                  activePickup.moved;
                const isSettling = recentlyPlacedId === layer.id;

                return (
                  <button
                    key={layer.id}
                    type="button"
                    aria-label={`${meta.name} placed on ${activeMask.surfaceLabel}. Drag to reposition, or resize, rotate, or remove.`}
                    aria-pressed={isSelected}
                    onPointerDown={(e) => handleLayerPointerDown(e, layer)}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (effectiveTool === 'place') setSelectedLayerId(layer.id);
                    }}
                    style={{
                      left: `${layer.xPct}%`,
                      top: `${layer.yPct}%`,
                      width: `${meta.distribution.pieceWidthPct}%`,
                      zIndex: 35 + layer.zIndex,
                      transform: `translate(-50%, -50%) rotate(${layer.rotationDeg}deg) scale(${layer.scale})`,
                      touchAction: 'none',
                      opacity: isBeingDragged ? 0 : layer.opacity,
                      pointerEvents:
                        effectiveTool === 'sprinkle' && canSprinkleSelected
                          ? 'none'
                          : 'auto',
                    }}
                    className={`absolute cursor-grab p-0 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-brass ${
                      isSettling ? 'animate-garnish-settle' : ''
                    } ${
                      isSelected && !isBeingDragged
                        ? 'ring-1 ring-brass/75 ring-offset-1 ring-offset-transparent'
                        : ''
                    }`}
                  >
                    <img
                      src={assetUrl(layer.variantUrl)}
                      alt={meta.alt}
                      draggable={false}
                      style={{ filter: meta.distribution.shadowCss }}
                      className="pointer-events-none block h-auto w-full object-contain"
                    />
                  </button>
                );
              })}

              {/* Subtle Sprinkle Brush Radius Reticle */}
              {showSprinkleReticle && (
                <div
                  aria-hidden="true"
                  style={{
                    left: `${hoverTarget.xPct}%`,
                    top: `${hoverTarget.yPct}%`,
                    width: `${sprinkleRadiusPct * 2}%`,
                    aspectRatio: '1 / 1',
                    transform: 'translate(-50%, -50%)',
                    borderColor: hoverTarget.isValid
                      ? 'rgba(226, 196, 130, 0.72)'
                      : 'rgba(184, 90, 67, 0.65)',
                    backgroundColor: hoverTarget.isValid
                      ? 'rgba(198, 162, 95, 0.06)'
                      : 'transparent',
                  }}
                  className="pointer-events-none absolute z-50 rounded-full border border-dashed"
                />
              )}

              {/* Quiet inline status bar during drag, sprinkle, or feedback */}
              {(isDraggingPickup || isSprinkling || feedback) && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 bottom-3 left-3 z-50 flex justify-center"
                >
                  <span
                    className={`border px-3 py-1.5 text-[11px] font-medium backdrop-blur-sm ${
                      isDraggingPickup || isSprinkling
                        ? hoverTarget.isValid
                          ? 'border-brass/70 bg-canvas/90 text-brass'
                          : 'border-[#b85a43]/70 bg-canvas/90 text-[#e49b87]'
                        : feedback?.tone === 'rejected'
                          ? 'border-[#b85a43]/70 bg-canvas/92 text-[#e49b87]'
                          : feedback?.tone === 'placed'
                            ? 'border-brass/60 bg-canvas/90 text-brass'
                            : 'border-hairline bg-canvas/90 text-ivory'
                    }`}
                  >
                    {isDraggingPickup || isSprinkling
                      ? hoverTarget.isValid
                        ? effectiveTool === 'sprinkle'
                          ? `Sprinkling onto ${hoverTarget.regionLabel ?? activeMask.surfaceLabel}`
                          : `Release onto ${hoverTarget.regionLabel ?? activeMask.surfaceLabel}`
                        : `Stay over the ${activeMask.surfaceLabel}`
                      : feedback?.text}
                  </span>
                </div>
              )}
            </div>

            {/* Stage footer strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-x border-b border-hairline bg-surface px-4 py-3">
              <p className="text-xs text-sand">
                <span>Target: {activeMask.surfaceLabel}</span>
                <span aria-hidden="true" className="mx-2 text-sand-dim">
                  ·
                </span>
                <span className="text-ivory tabular-nums">
                  {customization.layers.length} placed · {totalSprinkledCount} scattered
                </span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={history.length === 0}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 border border-hairline-subtle px-2.5 py-1.5 text-xs text-ivory transition-colors hover:border-brass disabled:cursor-not-allowed disabled:text-sand-dim disabled:hover:border-hairline-subtle"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Undo
                </button>
                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={
                    customization.layers.length === 0 &&
                    customization.strokes.length === 0
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 border border-hairline-subtle px-2.5 py-1.5 text-xs text-ivory transition-colors hover:border-brass disabled:cursor-not-allowed disabled:text-sand-dim disabled:hover:border-hairline-subtle"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 border border-hairline-subtle px-2.5 py-1.5 text-xs text-ivory transition-colors hover:border-brass"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>

            {!canUseLayered && dish.pendingAssets.length > 0 && (
              <p className="mt-3 border border-hairline-subtle bg-surface px-4 py-3 text-xs leading-relaxed text-sand">
                {dish.verificationNote} Pending overhead cutouts:{' '}
                <span className="text-ivory">{dish.pendingAssets.join(' · ')}</span>
              </p>
            )}
          </div>

          {/* Right Control Atelier */}
          <aside className="flex flex-col border border-hairline bg-surface lg:col-span-5">
            {/* Active Dish Summary + Interaction Mode */}
            <div className="border-b border-hairline px-5 py-5">
              <div key={`copy-${dish.id}-${effectiveMode}`} className="animate-studio-copy">
                <p className="text-xs text-brass">
                  {effectiveMode === 'layered'
                    ? 'Mode 2 · Alpha-Masked Cutout'
                    : 'Mode 1 · Contour-Masked Photo'}
                </p>
                <h3 className="mt-1 font-display text-2xl font-normal text-ivory sm:text-3xl">
                  {dish.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-sand">{dish.subtitle}</p>
              </div>

              {/* Place vs Sprinkle Mode Switch */}
              <div className="mt-4">
                <div
                  role="group"
                  aria-label="Ingredient interaction mode"
                  className="grid grid-cols-2 border border-hairline-subtle bg-canvas p-1"
                >
                  <button
                    type="button"
                    onClick={() => setToolMode('place')}
                    aria-pressed={effectiveTool === 'place'}
                    className={`cursor-pointer py-2 text-xs font-medium transition-colors ${
                      effectiveTool === 'place'
                        ? 'bg-brass text-canvas'
                        : 'text-sand hover:text-ivory'
                    }`}
                  >
                    Place Piece
                  </button>
                  <button
                    type="button"
                    onClick={() => canSprinkleSelected && setToolMode('sprinkle')}
                    aria-pressed={effectiveTool === 'sprinkle'}
                    disabled={!canSprinkleSelected}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors ${
                      !canSprinkleSelected
                        ? 'cursor-not-allowed text-sand-dim'
                        : effectiveTool === 'sprinkle'
                          ? 'cursor-pointer bg-brass text-canvas'
                          : 'cursor-pointer text-sand hover:text-ivory'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Sprinkle / Scatter
                  </button>
                </div>

                {effectiveTool === 'sprinkle' && canSprinkleSelected && (
                  <div className="mt-3 grid grid-cols-2 gap-4 border-t border-hairline-subtle pt-3">
                    <div>
                      <div className="flex items-center justify-between text-[11px]">
                        <label htmlFor="studio-sprinkle-density" className="text-sand">
                          Density
                        </label>
                        <span className="text-ivory tabular-nums">
                          {sprinkleDensity.toFixed(1)}×
                        </span>
                      </div>
                      <input
                        id="studio-sprinkle-density"
                        type="range"
                        min="0.4"
                        max="2"
                        step="0.2"
                        value={sprinkleDensity}
                        onChange={(e) => setSprinkleDensity(parseFloat(e.target.value))}
                        className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none bg-hairline accent-brass"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-[11px]">
                        <label htmlFor="studio-sprinkle-radius" className="text-sand">
                          Spread Radius
                        </label>
                        <span className="text-ivory tabular-nums">
                          {Math.round(sprinkleRadiusPct)}%
                        </span>
                      </div>
                      <input
                        id="studio-sprinkle-radius"
                        type="range"
                        min="4"
                        max="15"
                        step="0.5"
                        value={sprinkleRadiusPct}
                        onChange={(e) => setSprinkleRadiusPct(parseFloat(e.target.value))}
                        className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none bg-hairline accent-brass"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Ingredient Tray */}
            <div className="border-b border-hairline px-5 py-5">
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="font-display text-xl font-normal text-ivory">
                  Ingredients
                </h4>
                <span className="text-[11px] text-sand-dim">
                  {effectiveTool === 'sprinkle'
                    ? 'Brush over food to scatter'
                    : 'Drag piece onto food'}
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Filter ingredient category"
                className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1 border-b border-hairline-subtle"
              >
                {TOPPING_CATEGORIES.map((cat) => {
                  const active = cat.id === category;
                  return (
                    <button
                      key={cat.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setCategory(cat.id)}
                      className={`-mb-px cursor-pointer whitespace-nowrap border-b pb-2 text-xs transition-colors ${
                        active
                          ? 'border-brass font-medium text-ivory'
                          : 'border-transparent text-sand hover:text-ivory'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {availableToppings.map((topping) => {
                  const isActiveTopping = topping.id === selectedToppingId;
                  const isHeld =
                    activePickup?.source === 'palette' &&
                    activePickup.toppingId === topping.id;
                  const missing = missingAssets[topping.image];

                  return (
                    <button
                      key={topping.id}
                      type="button"
                      aria-pressed={isActiveTopping}
                      aria-label={`${topping.name}. ${
                        topping.distribution.defaultTool === 'sprinkle'
                          ? 'Brush across food to sprinkle or press Enter to scatter.'
                          : 'Drag onto food surface or press Enter to place.'
                      }`}
                      onPointerDown={(e) => handlePalettePointerDown(e, topping.id)}
                      onKeyDown={(e) => handlePaletteKeyDown(e, topping.id)}
                      style={{ touchAction: 'none' }}
                      className={`group flex cursor-grab items-center gap-2.5 border p-2 text-left transition-[border-color,background-color,opacity,transform] duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] active:cursor-grabbing ${
                        isHeld
                          ? 'scale-[0.98] border-brass bg-surface-elevated opacity-75'
                          : isActiveTopping
                            ? 'border-brass/80 bg-surface-elevated'
                            : 'border-hairline-subtle bg-canvas hover:border-brass/60'
                      }`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#151816] p-1">
                        {missing ? (
                          <span className="text-[10px] text-sand-dim">N/A</span>
                        ) : (
                          <img
                            src={assetUrl(topping.image)}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            onError={() => markAssetMissing(topping.image)}
                            className="pointer-events-none h-full w-full object-contain"
                          />
                        )}
                      </span>
                      <span className="pointer-events-none min-w-0">
                        <span className="block truncate text-xs font-medium text-ivory group-hover:text-brass">
                          {topping.shortLabel}
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] text-sand-dim">
                          {topping.note}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Piece Inspector OR Sprinkled Passes List */}
            <div className="border-b border-hairline px-5 py-4">
              {selectedLayer && selectedLayerMeta ? (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-xl font-normal text-ivory">
                      Selected Piece
                    </h4>
                    <span className="text-[11px] text-sand-dim tabular-nums">
                      {Math.round(selectedLayer.xPct)}% · {Math.round(selectedLayer.yPct)}%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between text-[11px]">
                        <label htmlFor="studio-layer-scale" className="text-sand">
                          Scale
                        </label>
                        <span className="text-ivory tabular-nums">
                          {selectedLayer.scale.toFixed(2)}×
                        </span>
                      </div>
                      <input
                        id="studio-layer-scale"
                        type="range"
                        min="0.45"
                        max="1.8"
                        step="0.05"
                        value={selectedLayer.scale}
                        onPointerDown={() => pushHistory(customization)}
                        onChange={(e) =>
                          updateLayerProp(selectedLayer.id, {
                            scale: parseFloat(e.target.value),
                          })
                        }
                        className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none bg-hairline accent-brass"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-[11px]">
                        <label htmlFor="studio-layer-rotation" className="text-sand">
                          Rotation
                        </label>
                        <span className="text-ivory tabular-nums">
                          {selectedLayer.rotationDeg}°
                        </span>
                      </div>
                      <input
                        id="studio-layer-rotation"
                        type="range"
                        min="-180"
                        max="180"
                        step="1"
                        value={selectedLayer.rotationDeg}
                        onPointerDown={() => pushHistory(customization)}
                        onChange={(e) =>
                          updateLayerProp(selectedLayer.id, {
                            rotationDeg: parseInt(e.target.value, 10),
                          })
                        }
                        className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none bg-hairline accent-brass"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => reorderLayer(selectedLayer.id, 'forward')}
                      disabled={selectedSortedIndex === sortedLayers.length - 1}
                      className="inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap border border-hairline-subtle py-1.5 text-[11px] text-ivory transition-colors hover:border-brass disabled:cursor-not-allowed disabled:text-sand-dim"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      Forward
                    </button>
                    <button
                      type="button"
                      onClick={() => reorderLayer(selectedLayer.id, 'backward')}
                      disabled={selectedSortedIndex <= 0}
                      className="inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap border border-hairline-subtle py-1.5 text-[11px] text-ivory transition-colors hover:border-brass disabled:cursor-not-allowed disabled:text-sand-dim"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLayer(selectedLayer.id)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap border border-hairline-subtle py-1.5 text-[11px] text-ivory transition-colors hover:border-[#a3351d] hover:text-[#e07d67]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : customization.strokes.length > 0 ? (
                <div>
                  <h4 className="font-display text-lg font-normal text-ivory">
                    Seasoning Passes
                  </h4>
                  <ul className="mt-2 max-h-28 space-y-1.5 overflow-y-auto pr-1">
                    {customization.strokes.map((stroke) => {
                      const meta = TOPPING_CATALOG[stroke.toppingId];
                      if (!meta) return null;
                      return (
                        <li
                          key={stroke.id}
                          className="flex items-center justify-between gap-2 border border-hairline-subtle bg-canvas px-2.5 py-1.5 text-xs"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <img
                              src={assetUrl(meta.image)}
                              alt=""
                              aria-hidden="true"
                              className="h-5 w-5 shrink-0 object-contain"
                            />
                            <span className="truncate text-ivory">{meta.shortLabel}</span>
                            <span className="whitespace-nowrap text-[11px] text-sand-dim tabular-nums">
                              {stroke.particles.length} pcs
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => removeStroke(stroke.id)}
                            aria-label={`Remove ${meta.shortLabel} pass`}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center text-sand hover:text-[#e07d67]"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-sand-dim">
                  In <span className="text-ivory">Sprinkle</span> mode, press and drag
                  across the {activeMask.surfaceLabel} to scatter real seasoning grains.
                  In <span className="text-ivory">Place</span> mode, drag individual
                  garnish pieces directly onto the food.
                </p>
              )}
            </div>

            {/* Reserve CTA */}
            <div className="px-5 py-4">
              <button
                type="button"
                onClick={onAttachToReservation}
                className="w-full cursor-pointer border border-brass bg-brass px-5 py-3.5 text-xs font-semibold tracking-[0.06em] text-canvas transition-colors hover:bg-brass-hover"
              >
                Reserve With This Dish
              </button>
            </div>
          </aside>
        </div>

        {/* Physical floating PNG preview following pointer/touch during drag */}
        {activePickup && activePickup.moved && floatingVariantUrl && floatingMeta && (
          <div
            aria-hidden="true"
            style={{
              left: activePickup.clientX,
              top: activePickup.clientY,
              width: floatingSizePx,
              transform: `translate(-50%, -50%) rotate(${
                activePickup.source === 'layer' ? activePickup.layerRotationDeg : -6
              }deg) scale(${hoverTarget.isValid ? 1 : 1.06})`,
              opacity: hoverTarget.isValid ? 1 : 0.6,
            }}
            className="pointer-events-none fixed z-[70] transition-[opacity,transform] duration-100"
          >
            <img
              src={assetUrl(floatingVariantUrl)}
              alt=""
              draggable={false}
              style={{
                filter: hoverTarget.isValid
                  ? floatingMeta.distribution.shadowCss
                  : 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.5))',
              }}
              className="block h-auto w-full object-contain"
            />
          </div>
        )}

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </section>
  );
}
