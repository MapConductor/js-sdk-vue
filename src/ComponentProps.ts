import type { DefineSetupFnComponent, SlotsType, StyleValue, VNodeChild } from 'vue';
import type {
  AttributionRule,
  CircleState,
  GeoPoint,
  GeoRectBounds,
  GroundImageState,
  MapCameraPosition,
  MapServiceRegistry,
  MarkerAnimation,
  MarkerAnimationOverlayEntry,
  MarkerIcon,
  MarkerState,
  Offset,
  OnCircleEventHandler,
  OnGroundImageEventHandler,
  OnMarkerEventHandler,
  OnPolygonEventHandler,
  OnPolylineEventHandler,
  OnRectangleEventHandler,
  PolygonState,
  PolylineState,
  RasterLayerSource,
  RasterLayerState,
  RectangleState,
  Serializable,
} from '@mapconductor/js-sdk-core';
import type { AddProgressCallbacks } from './AddProgress';
import type { MapViewScope } from './MapViewScope';

/**
 * The public props of each component, with the names js-sdk-react uses
 * (`MarkerStateProps | MarkerPositionProps`, ...).
 *
 * The components are typed with these instead of what `defineComponent`
 * infers from the runtime declarations: the inferred type lists the props
 * with defaults in an order that changes from build to build, which made
 * `scripts/api-surface.mjs check` fail on an unchanged package. Spelling
 * the types out also keeps the recorded API readable.
 */

/** A component of this package: its props, and the slots it renders. */
export type SdkComponent<P extends Record<string, any>, S extends Record<string, any> = {}> =
  DefineSetupFnComponent<P, {}, SlotsType<S>>;

/** Slots of a component that renders its children. */
export interface DefaultSlot {
  default?: () => VNodeChild;
}

// ---- Marker ----

export interface MarkerStateProps {
  state: MarkerState;
  position?: never;
}

export interface MarkerPositionProps<TExtra extends Serializable = Serializable> {
  state?: never;
  position: GeoPoint;
  id?: string | null;
  zIndex?: number | null;
  clickable?: boolean;
  draggable?: boolean;
  icon?: MarkerIcon | null;
  animation?: MarkerAnimation | null;
  extra?: TExtra | null;
  onClick?: OnMarkerEventHandler<TExtra> | null;
  onDragStart?: OnMarkerEventHandler<TExtra> | null;
  onDrag?: OnMarkerEventHandler<TExtra> | null;
  onDragEnd?: OnMarkerEventHandler<TExtra> | null;
  onAnimateStart?: OnMarkerEventHandler<TExtra> | null;
  onAnimateEnd?: OnMarkerEventHandler<TExtra> | null;
}

export type MarkerProps = MarkerStateProps | MarkerPositionProps;

export interface MarkersProps extends AddProgressCallbacks {
  /** An array (reactive or not) or any iterable. */
  states: Iterable<MarkerState>;
}

// ---- Circle ----

export interface CircleStateProps {
  state: CircleState;
  center?: never;
  radiusMeters?: never;
}

export interface CirclePositionProps<TExtra extends Serializable = Serializable> {
  state?: never;
  center: GeoPoint;
  radiusMeters: number;
  id?: string | null;
  strokeColor?: string;
  strokeWidth?: number;
  fillColor?: string;
  zIndex?: number | null;
  geodesic?: boolean;
  clickable?: boolean;
  extra?: TExtra | null;
  onClick?: OnCircleEventHandler<TExtra> | null;
}

export type CircleProps = CircleStateProps | CirclePositionProps;

export interface CirclesProps extends AddProgressCallbacks {
  states: Iterable<CircleState>;
}

// ---- Polyline ----

export interface PolylineStateProps {
  state: PolylineState;
  points?: never;
  bounds?: never;
}

interface PolylineCommonProps<TExtra extends Serializable = Serializable> {
  id?: string | null;
  strokeColor?: string;
  strokeWidth?: number;
  geodesic?: boolean;
  clickable?: boolean;
  zIndex?: number;
  extra?: TExtra | null;
  onClick?: OnPolylineEventHandler<TExtra> | null;
}

export interface PolylinePointsProps<TExtra extends Serializable = Serializable> extends PolylineCommonProps<TExtra> {
  state?: never;
  points: GeoPoint[];
  bounds?: never;
}

export interface PolylineBoundsProps<TExtra extends Serializable = Serializable> extends PolylineCommonProps<TExtra> {
  state?: never;
  points?: never;
  bounds: GeoRectBounds;
}

export type PolylineProps = PolylineStateProps | PolylinePointsProps | PolylineBoundsProps;

export interface PolylinesProps extends AddProgressCallbacks {
  states: Iterable<PolylineState>;
}

// ---- Polygon ----

export interface PolygonStateProps {
  state: PolygonState;
  points?: never;
  bounds?: never;
}

interface PolygonCommonProps<TExtra extends Serializable = Serializable> {
  id?: string | null;
  strokeColor?: string;
  strokeWidth?: number;
  fillColor?: string;
  geodesic?: boolean;
  clickable?: boolean;
  zIndex?: number;
  extra?: TExtra | null;
  onClick?: OnPolygonEventHandler<TExtra> | null;
}

export interface PolygonPointsProps<TExtra extends Serializable = Serializable> extends PolygonCommonProps<TExtra> {
  state?: never;
  points: GeoPoint[];
  holes?: GeoPoint[][];
  bounds?: never;
}

export interface PolygonBoundsProps<TExtra extends Serializable = Serializable> extends PolygonCommonProps<TExtra> {
  state?: never;
  points?: never;
  holes?: never;
  bounds: GeoRectBounds;
}

export type PolygonProps = PolygonStateProps | PolygonPointsProps | PolygonBoundsProps;

export interface PolygonsProps extends AddProgressCallbacks {
  states: Iterable<PolygonState>;
}

// ---- Rectangle ----

export interface RectangleStateProps {
  state: RectangleState;
  bounds?: never;
}

export interface RectangleBoundsProps<TExtra extends Serializable = Serializable> {
  state?: never;
  bounds: GeoRectBounds;
  id?: string | null;
  strokeColor?: string;
  strokeWidth?: number;
  fillColor?: string;
  clickable?: boolean;
  zIndex?: number;
  extra?: TExtra | null;
  onClick?: OnRectangleEventHandler<TExtra> | null;
}

export type RectangleProps = RectangleStateProps | RectangleBoundsProps;

export interface RectanglesProps extends AddProgressCallbacks {
  states: Iterable<RectangleState>;
}

// ---- GroundImage ----

export interface GroundImageStateProps {
  state: GroundImageState;
  bounds?: never;
  imageUrl?: never;
}

export interface GroundImageBoundsProps<TExtra extends Serializable = Serializable> {
  state?: never;
  bounds: GeoRectBounds;
  imageUrl: string;
  opacity?: number;
  tileSize?: number;
  clickable?: boolean;
  id?: string | null;
  extra?: TExtra | null;
  onClick?: OnGroundImageEventHandler<TExtra> | null;
}

export type GroundImageProps = GroundImageStateProps | GroundImageBoundsProps;

// ---- RasterLayer ----

export interface RasterLayerStateProps {
  state: RasterLayerState;
  source?: never;
}

export interface RasterLayerSourceProps {
  state?: never;
  source: RasterLayerSource;
  opacity?: number;
  visible?: boolean;
  zIndex?: number;
  userAgent?: string;
  id?: string | null;
  extraHeaders?: Record<string, string> | null;
  debug?: boolean;
}

export type RasterLayerProps = RasterLayerStateProps | RasterLayerSourceProps;

// ---- InfoBubble ----

/**
 * How the bubble looks. Each one left out falls back to its `--mc-bubble-*`
 * custom property. Lengths are px. `class` (an attribute, not a prop) is added
 * to the bubble's element next to `mc-info-bubble`.
 */
export interface InfoBubbleStyleProps {
  bubbleColor?: string;
  borderColor?: string;
  /** 枠線の太さ(px)。android の borderWidth / ios の borderWidth と同一契約。 */
  borderWidth?: number;
  contentPadding?: number;
  cornerRadius?: number;
  tailSize?: number;
}

export interface InfoBubbleMarkerProps extends InfoBubbleStyleProps {
  /** Anchor the bubble to a marker (tracks the marker's position/icon). */
  marker: MarkerState;
  position?: never;
}

export interface InfoBubblePositionProps extends InfoBubbleStyleProps {
  marker?: never;
  /** Anchor the bubble to an arbitrary geo position. */
  position: GeoPoint;
}

/** Pass exactly one of `marker` or `position`. The content is the default slot. */
export type InfoBubbleProps = InfoBubbleMarkerProps | InfoBubblePositionProps;

export interface InfoBubbleCustomProps {
  marker: MarkerState;
  tailOffset: Offset;
}

export type DrawInfoBubbleProps = InfoBubbleStyleProps;

/** @internal */
export interface InfoBubbleOverlayProps {
  positionOffset: Offset;
  iconSize: { width: number; height: number };
  iconOffset: Offset;
  infoAnchorOffset: Offset;
  tailOffset: Offset;
  bubbleStyle?: StyleValue;
}

// ---- Map-level ----

export interface MapAttributionOverlayProps {
  scope: MapViewScope;
  camera: MapCameraPosition;
  designAttributionRules?: readonly AttributionRule[];
}

export type ResolveScreenOffset = (
  entry: MarkerAnimationOverlayEntry,
) => Offset | null | Promise<Offset | null>;

export interface MarkerAnimationLayerProps {
  entries: MarkerAnimationOverlayEntry[];
  resolveScreenOffset: ResolveScreenOffset;
}

export interface MapViewScopeProviderProps {
  scope: MapViewScope;
}

export interface MapServiceRegistryProviderProps {
  registry?: MapServiceRegistry | null;
}
