import { InjectionKey, ComputedRef, DefineSetupFnComponent, SlotsType, VNodeChild, StyleValue, PropType } from 'vue';
import { MapViewControllerInterface, MapViewStateInterface, MapDesignTypeInterface, CircleState, Serializable, GeoPoint, OnCircleEventHandler, AddProgressCallbacks, GroundImageState, GeoRectBounds, OnGroundImageEventHandler, MarkerState, Offset, MapCameraPosition, AttributionRule, MapServiceRegistry, MarkerIcon, MarkerAnimation, OnMarkerEventHandler, MarkerAnimationOverlayEntry, PolygonState, OnPolygonEventHandler, PolylineState, OnPolylineEventHandler, RasterLayerState, RasterLayerSource, RectangleState, OnRectangleEventHandler, MapViewStyle, CameraRestriction } from '@mapconductor/js-sdk-core';
export { AddProgressCallbacks, MarkerAnimationStore } from '@mapconductor/js-sdk-core';
import { M as MapViewScope } from './MapViewScope-6bItpTjl.js';
export { I as InfoBubbleEntry, p as provideMapViewScope } from './MapViewScope-6bItpTjl.js';

/**
 * プロバイダのビュー（MapLibreView, GoogleMapsView, ...）と SDK 内部の Vue
 * コンポーネントの間の配線。js-sdk-react の `MapContextValue` と同じ形。
 *
 * コントローラは公開しない（{@link MapContextInternal} 側に置く）。アプリケーション
 * コードは state オブジェクトを使うこと — mapViewState.moveCameraTo(),
 * markerState.setPosition(), ... — ネイティブへ触るなら getMapViewHolder()。
 *
 * 値は `shallowReactive` なので、computed / watch / テンプレートから読めば追随する。
 */
interface MapContextValue {
    readonly isReady: boolean;
    /**
     * このマップの状態オブジェクト。カメラは `state.cameraPosition` から読む。
     * 変化を追いたい場合は `onCameraMove` / `onCameraMoveEnd` を使う。
     */
    readonly state: MapViewStateInterface<MapDesignTypeInterface<unknown>> | null;
}
/**
 * プロバイダのビューと SDK 内部のコンポーネントだけが使う配線。**公開 API ではない。**
 */
interface MapContextInternal {
    readonly controller: MapViewControllerInterface | null;
}
/**
 * プロバイダのビューが子へ供給する値を作る。戻り値のフィールドを書き換えると、
 * それを読んでいる子が追随する。**プロバイダのビュー専用。**
 */
declare function createMapContextValue(initial: MapContextSource): MapContextSource;
/**
 * {@link createMapContextValue} で作った値を子へ供給する。React の
 * `<MapContext.Provider value>` に当たる。**プロバイダのビュー専用。**
 */
declare function provideMapContext(value: MapContextSource): void;
/**
 * コンテキストから内部配線（{@link MapContextInternal}）を取り出す。**SDK 内部専用。**
 */
declare function mapContextInternal(value: MapContextValue): MapContextInternal;
/**
 * 地図エンジンの初期化が完了したかを返す。`onMapLoaded` が呼ばれる瞬間と同じで、
 * **そのイベントを「値」として読む**もの。js-sdk-react の `useMapLoaded()` に当たり、
 * Vue では `ComputedRef` を返す。
 */
declare function useMapLoaded(): ComputedRef<boolean>;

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
type SdkComponent<P extends Record<string, any>, S extends Record<string, any> = {}> = DefineSetupFnComponent<P, {}, SlotsType<S>>;
/** Slots of a component that renders its children. */
interface DefaultSlot {
    default?: () => VNodeChild;
}
interface MarkerStateProps {
    state: MarkerState;
    position?: never;
}
interface MarkerPositionProps<TExtra extends Serializable = Serializable> {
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
type MarkerProps = MarkerStateProps | MarkerPositionProps;
interface MarkersProps extends AddProgressCallbacks {
    /** An array (reactive or not) or any iterable. */
    states: Iterable<MarkerState>;
}
interface CircleStateProps {
    state: CircleState;
    center?: never;
    radiusMeters?: never;
}
interface CirclePositionProps<TExtra extends Serializable = Serializable> {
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
type CircleProps = CircleStateProps | CirclePositionProps;
interface CirclesProps extends AddProgressCallbacks {
    states: Iterable<CircleState>;
}
interface PolylineStateProps {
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
interface PolylinePointsProps<TExtra extends Serializable = Serializable> extends PolylineCommonProps<TExtra> {
    state?: never;
    points: GeoPoint[];
    bounds?: never;
}
interface PolylineBoundsProps<TExtra extends Serializable = Serializable> extends PolylineCommonProps<TExtra> {
    state?: never;
    points?: never;
    bounds: GeoRectBounds;
}
type PolylineProps = PolylineStateProps | PolylinePointsProps | PolylineBoundsProps;
interface PolylinesProps extends AddProgressCallbacks {
    states: Iterable<PolylineState>;
}
interface PolygonStateProps {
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
interface PolygonPointsProps<TExtra extends Serializable = Serializable> extends PolygonCommonProps<TExtra> {
    state?: never;
    points: GeoPoint[];
    holes?: GeoPoint[][];
    bounds?: never;
}
interface PolygonBoundsProps<TExtra extends Serializable = Serializable> extends PolygonCommonProps<TExtra> {
    state?: never;
    points?: never;
    holes?: never;
    bounds: GeoRectBounds;
}
type PolygonProps = PolygonStateProps | PolygonPointsProps | PolygonBoundsProps;
interface PolygonsProps extends AddProgressCallbacks {
    states: Iterable<PolygonState>;
}
interface RectangleStateProps {
    state: RectangleState;
    bounds?: never;
}
interface RectangleBoundsProps<TExtra extends Serializable = Serializable> {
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
type RectangleProps = RectangleStateProps | RectangleBoundsProps;
interface RectanglesProps extends AddProgressCallbacks {
    states: Iterable<RectangleState>;
}
interface GroundImageStateProps {
    state: GroundImageState;
    bounds?: never;
    imageUrl?: never;
}
interface GroundImageBoundsProps<TExtra extends Serializable = Serializable> {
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
type GroundImageProps = GroundImageStateProps | GroundImageBoundsProps;
interface RasterLayerStateProps {
    state: RasterLayerState;
    source?: never;
}
interface RasterLayerSourceProps {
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
type RasterLayerProps = RasterLayerStateProps | RasterLayerSourceProps;
/**
 * How the bubble looks. Each one left out falls back to its `--mc-bubble-*`
 * custom property. Lengths are px. `class` (an attribute, not a prop) is added
 * to the bubble's element next to `mc-info-bubble`.
 */
interface InfoBubbleStyleProps {
    bubbleColor?: string;
    borderColor?: string;
    /** 枠線の太さ(px)。android の borderWidth / ios の borderWidth と同一契約。 */
    borderWidth?: number;
    contentPadding?: number;
    cornerRadius?: number;
    tailSize?: number;
}
interface InfoBubbleMarkerProps extends InfoBubbleStyleProps {
    /** Anchor the bubble to a marker (tracks the marker's position/icon). */
    marker: MarkerState;
    position?: never;
}
interface InfoBubblePositionProps extends InfoBubbleStyleProps {
    marker?: never;
    /** Anchor the bubble to an arbitrary geo position. */
    position: GeoPoint;
}
/** Pass exactly one of `marker` or `position`. The content is the default slot. */
type InfoBubbleProps = InfoBubbleMarkerProps | InfoBubblePositionProps;
interface InfoBubbleCustomProps {
    marker: MarkerState;
    tailOffset: Offset;
}
type DrawInfoBubbleProps = InfoBubbleStyleProps;
interface MapAttributionOverlayProps {
    scope: MapViewScope;
    camera: MapCameraPosition;
    designAttributionRules?: readonly AttributionRule[];
}
type ResolveScreenOffset = (entry: MarkerAnimationOverlayEntry) => Offset | null | Promise<Offset | null>;
interface MarkerAnimationLayerProps {
    entries: MarkerAnimationOverlayEntry[];
    resolveScreenOffset: ResolveScreenOffset;
}
interface MapViewScopeProviderProps {
    scope: MapViewScope;
}
interface MapServiceRegistryProviderProps {
    registry?: MapServiceRegistry | null;
}

/** js-sdk-react の `<MapViewScopeProvider>` に当たるコンポーネント版。 */
declare const MapViewScopeProvider: SdkComponent<MapViewScopeProviderProps, DefaultSlot>;

/**
 * Efficiently registers many markers without one component per marker.
 * Mirrors `MarkerCompose.kt#Markers(states)` and js-sdk-react's `<Markers>`.
 *
 * Only this instance's ids are added and removed, so several `<Markers>` and
 * `<Marker>` can share one map. A state whose id stays from one list to the
 * next keeps its first object, which takes the new values in place. A reactive
 * array is followed into (pushes and splices count); a plain array has to be
 * replaced.
 */
declare const Markers: SdkComponent<MarkersProps>;
/**
 * Registers a single marker: either `:state` (a MarkerState the app owns) or
 * `:position` and the other props. Mirrors `MarkerCompose.kt#Marker(state)` and
 * `MarkerCompose.kt#Marker(position, ...)`.
 *
 * ```vue
 * <Marker :position="tokyo" @click="onClick" />
 * <Marker :state="markerState" />
 * ```
 */
declare const Marker: SdkComponent<MarkerProps>;

/**
 * Efficiently registers many circles without one component per circle.
 * Mirrors `CircleCompose.kt#Circles(states)` and js-sdk-react's `<Circles>`.
 *
 * Only this instance's ids are added and removed, so several `<Circles>` and
 * `<Circle>` can share one map; unmounting removes this instance's circles
 * and no others.
 */
declare const Circles: SdkComponent<CirclesProps>;
/**
 * Registers a single circle: either `:state` or `:center` + `:radius-meters`
 * and the other props. Mirrors `CircleCompose.kt#Circle(state)` and
 * `CircleCompose.kt#Circle(center, ...)`.
 */
declare const Circle: SdkComponent<CircleProps>;

/**
 * Efficiently registers many polygons without one component per polygon.
 * Mirrors `PolygonComponent.kt#Polygons(states)` and js-sdk-react's `<Polygons>`.
 */
declare const Polygons: SdkComponent<PolygonsProps>;
/**
 * Registers a single polygon: `:state`, `:points` (with optional `:holes`), or
 * `:bounds`. Mirrors `PolygonComponent.kt#Polygon(state)`,
 * `Polygon(points, ...)` and `Polygon(bounds, ...)`.
 */
declare const Polygon: SdkComponent<PolygonProps>;

/**
 * Puts a rectangle on the map. With `:state`, assigning its properties
 * (`bounds` among them) changes it in place; with `:bounds` and the other
 * props, a state is made once and each changed prop is assigned to it.
 * Mirrors `RectangleComponent.kt#Rectangle(state)` and
 * `RectangleComponent.kt#Rectangle(bounds, ...)`. It is drawn as a polygon.
 */
declare const Rectangle: SdkComponent<RectangleProps>;
/**
 * Efficiently add many rectangles without one component per rectangle, as
 * `<Polygons>` does for polygons. Mirrors `RectangleComponent.kt#Rectangles(states)`.
 */
declare const Rectangles: SdkComponent<RectanglesProps>;

/**
 * Efficiently registers many polylines without one component per polyline.
 * Mirrors `PolylineComponent.kt#Polylines(states)` and js-sdk-react's `<Polylines>`.
 */
declare const Polylines: SdkComponent<PolylinesProps>;
/**
 * Registers a single polyline: `:state`, `:points`, or `:bounds` (drawn as the
 * rectangle's outline). Mirrors `PolylineComponent.kt#Polyline(state)`,
 * `Polyline(points, ...)` and `Polyline(bounds, ...)`.
 */
declare const Polyline: SdkComponent<PolylineProps>;

/**
 * Registers a ground image overlay: `:state`, or `:bounds` + `:image-url` and
 * the other props. Mirrors `GroundImageComponent.kt#GroundImage(state)` and
 * `GroundImage(bounds, image, ...)` (the web uses imageUrl instead of a Drawable).
 */
declare const GroundImage: SdkComponent<GroundImageProps>;

/**
 * Registers a raster tile layer: `:state`, or `:source` and the other props.
 * Mirrors `RasterLayerComponent.kt#RasterLayer(state)` and `RasterLayer(source, ...)`.
 */
declare const RasterLayer: SdkComponent<RasterLayerProps>;

/**
 * The map's attribution line: the design's rules and every visible raster
 * layer's, for the current camera. Same markup as js-sdk-react's
 * `MapAttributionOverlay` (`.mc-map-attribution`).
 */
declare const MapAttributionOverlay: SdkComponent<MapAttributionOverlayProps>;

/**
 * Draws a styled speech-bubble anchored to either a marker (`:marker`) or an
 * arbitrary geo position (`:position`). Mirrors the overloaded
 * `InfoBubbleCompose.kt#InfoBubble(marker, ...)` / `InfoBubble(position, ...)`.
 *
 * The content is the default slot. `class` is added to the bubble's element,
 * next to `mc-info-bubble` (js-sdk-react's `className`). A style prop left out
 * falls back to its `--mc-bubble-*` custom property.
 *
 * ```vue
 * <InfoBubble :marker="marker" class="my-bubble"><h1>{{ title }}</h1></InfoBubble>
 * ```
 */
declare const InfoBubble: SdkComponent<InfoBubbleProps, DefaultSlot>;
/**
 * Registers a fully custom bubble content (the default slot), anchored to a
 * marker. Mirrors `InfoBubbleCompose.kt#InfoBubbleCustom`. `class` is put on
 * the element that holds the slot, as `mc-info-bubble-custom <class>`.
 */
declare const InfoBubbleCustom: SdkComponent<InfoBubbleCustomProps, DefaultSlot>;

/**
 * The bubble itself: one div, its tail drawn by `::before` and `::after`.
 * Same markup and stylesheet as js-sdk-react's `DrawInfoBubble`.
 *
 * No style attribute anywhere, so an app's stylesheet reaches every part of it.
 * The look comes from `--mc-bubble-*` custom properties (see infoBubbleStyles);
 * a prop that is given wins over them, one that is left out leaves them in
 * charge. `class` given to it is added next to `mc-info-bubble`.
 */
declare const DrawInfoBubble: SdkComponent<DrawInfoBubbleProps, DefaultSlot>;

/**
 * Screen-space marker-animation overlay: a sibling layer between the native
 * map view and InfoBubbles. Renders nothing while no animation is in flight.
 * Same as js-sdk-react's `MarkerAnimationLayer`.
 */
declare const MarkerAnimationLayer: SdkComponent<MarkerAnimationLayerProps>;

/** 各 `vue-for-*` のマップビューが、自分の `state.serviceRegistry` を子へ供給する。 */
declare function provideMapServiceRegistry(registry: MapServiceRegistry | null | undefined): void;
/** js-sdk-react の `<MapServiceRegistryProvider>` に当たるコンポーネント版。 */
declare const MapServiceRegistryProvider: SdkComponent<MapServiceRegistryProviderProps, DefaultSlot>;
/**
 * スコープ内のレジストリを取得する。マップの外では `EmptyMapServiceRegistry`
 * （`get()` が常に null）を返す。
 */
declare function useMapServiceRegistry(): MapServiceRegistry;

type OnMapLoadedHandler<TState> = (state: TState) => void;
type OnMapEventHandler = (point: GeoPoint) => void;
type OnCameraMoveHandler = (camera: MapCameraPosition) => void;
/**
 * 全プロバイダのマップビューが共通に受け取る props。js-sdk-react の
 * `MapViewBaseProps` と同じ名前・同じ意味。
 *
 * コールバックは prop として宣言してあるので、テンプレートでは
 * `@map-loaded` / `@map-click` / `@camera-move-end` のようにも書ける。
 * 地図の見た目は js-sdk-react と同じく `mapStyle`（要素自身の `style` とは別）。
 */
interface MapViewBaseProps<TState extends MapViewStateInterface<MapDesignTypeInterface<unknown>>> {
    state: TState;
    mapStyle?: MapViewStyle | null;
    onStyleDiagnostics?: (diagnostics: readonly string[]) => void;
    onMapLoaded?: OnMapLoadedHandler<TState>;
    onMapClick?: OnMapEventHandler;
    onMapLongClick?: OnMapEventHandler;
    onCameraMoveStart?: OnCameraMoveHandler;
    onCameraMove?: OnCameraMoveHandler;
    onCameraMoveEnd?: OnCameraMoveHandler;
    cameraRestriction?: CameraRestriction | null;
}
/**
 * {@link MapViewBaseProps} の実行時宣言。`vue-for-*` のビューが
 * `props: { ...mapViewBaseProps<XxxViewState>(), ...固有 }` として使う。
 */
declare function mapViewBaseProps<TState extends MapViewStateInterface<MapDesignTypeInterface<unknown>>>(): {
    state: {
        type: PropType<TState>;
        required: true;
    };
    mapStyle: {
        type: PropType<MapViewStyle | null>;
        default: null;
    };
    onStyleDiagnostics: PropType<(diagnostics: readonly string[]) => void>;
    onMapLoaded: PropType<OnMapLoadedHandler<TState>>;
    onMapClick: PropType<OnMapEventHandler>;
    onMapLongClick: PropType<OnMapEventHandler>;
    onCameraMoveStart: PropType<OnCameraMoveHandler>;
    onCameraMove: PropType<OnCameraMoveHandler>;
    onCameraMoveEnd: PropType<OnCameraMoveHandler>;
    cameraRestriction: {
        type: PropType<CameraRestriction | null>;
        default: null;
    };
};

export { Circle, Circles, DrawInfoBubble, GroundImage, InfoBubble, InfoBubbleCustom, InfoBubbleOverlay, MapAttributionOverlay, MapContextKey, MapServiceRegistryProvider, MapViewScope, MapViewScopeProvider, Marker, MarkerAnimationLayer, Markers, Polygon, Polygons, Polyline, Polylines, RasterLayer, Rectangle, Rectangles, createMapContextValue, mapContextInternal, mapViewBaseProps, provideMapContext, provideMapServiceRegistry, useMapContext, useMapLoaded, useMapServiceRegistry };
export type { CirclePositionProps, CircleProps, CircleStateProps, CirclesProps, DefaultSlot, DrawInfoBubbleProps, GroundImageBoundsProps, GroundImageProps, GroundImageStateProps, InfoBubbleCustomProps, InfoBubbleMarkerProps, InfoBubbleOverlayProps, InfoBubblePositionProps, InfoBubbleProps, InfoBubbleStyleProps, MapAttributionOverlayProps, MapContextInternal, MapContextSource, MapContextValue, MapServiceRegistryProviderProps, MapViewBaseProps, MapViewScopeProviderProps, MarkerAnimationLayerProps, MarkerPositionProps, MarkerProps, MarkerStateProps, MarkersProps, OnCameraMoveHandler, OnMapEventHandler, OnMapLoadedHandler, PolygonBoundsProps, PolygonPointsProps, PolygonProps, PolygonStateProps, PolygonsProps, PolylineBoundsProps, PolylinePointsProps, PolylineProps, PolylineStateProps, PolylinesProps, RasterLayerProps, RasterLayerSourceProps, RasterLayerStateProps, RectangleBoundsProps, RectangleProps, RectangleStateProps, RectanglesProps, ResolveScreenOffset, SdkComponent };
