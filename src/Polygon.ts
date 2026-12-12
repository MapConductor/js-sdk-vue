import { defineComponent, h, type PropType } from 'vue';
import type { SdkComponent, PolygonProps, PolygonsProps } from './ComponentProps';
import { useMapViewScope } from './MapViewScope';
import { usePolygonCollection } from './PolygonCollection';
import { registerState } from './registerState';
import { bindProps } from './bindProps';
import { rawState } from './rawState';
import { boundsRing } from './boundsRing';
import {
  createPolygonState,
  type PolygonState,
  type OnPolygonEventHandler,
  unionHolesInPlace,
  type GeoPoint,
  type GeoRectBounds,
  type Serializable,
} from '@mapconductor/js-sdk-core';

/** Registers a single polygon. Mirrors `PolygonComponent.kt#Polygon(state)`. */
const PolygonWithState = defineComponent({
    name: 'PolygonWithState',
    inheritAttrs: false,
    props: {
        state: { type: Object as PropType<PolygonState>, required: true },
    },
    setup(props) {
        const { polygonCollector } = useMapViewScope();
        registerState(polygonCollector, () => props.state, (state) => {
            if (state.holes.length > 1) unionHolesInPlace(state);
        });
        return () => null;
    },
});

const asPolygon = (state: PolygonState): PolygonState => state;

/**
 * Efficiently registers many polygons without one component per polygon.
 * Mirrors `PolygonComponent.kt#Polygons(states)` and js-sdk-react's `<Polygons>`.
 */
export const Polygons = defineComponent({
    name: 'Polygons',
    inheritAttrs: false,
    props: {
        states: { type: Object as PropType<Iterable<PolygonState>>, required: true },
        onAddStart: Function as PropType<(total: number) => void>,
        onAddProgress: Function as PropType<(added: number, total: number) => void>,
        onAddEnd: Function as PropType<(total: number) => void>,
    },
    setup(props) {
        const { polygonCollector } = useMapViewScope();
        usePolygonCollection(polygonCollector, () => props.states, asPolygon, () => ({
            onAddStart: props.onAddStart,
            onAddProgress: props.onAddProgress,
            onAddEnd: props.onAddEnd,
        }));
        return () => null;
    },
}) as unknown as SdkComponent<PolygonsProps>;

const polygonCommonProps = {
    id: String as PropType<string | null>,
    strokeColor: String,
    strokeWidth: Number,
    fillColor: String,
    geodesic: { type: Boolean, default: undefined },
    clickable: { type: Boolean, default: undefined },
    zIndex: Number,
    extra: { type: null as unknown as PropType<Serializable | null> },
    onClick: Function as PropType<OnPolygonEventHandler | null>,
};

const PolygonFromPointsProps = defineComponent({
    name: 'PolygonFromPointsProps',
    inheritAttrs: false,
    props: {
        ...polygonCommonProps,
        points: { type: Array as PropType<GeoPoint[]>, required: true },
        holes: Array as PropType<GeoPoint[][]>,
    },
    setup(props) {
        const state = createPolygonState({
            points: props.points,
            holes: props.holes ?? [],
            id: props.id,
            strokeColor: props.strokeColor ?? '#000000',
            strokeWidth: props.strokeWidth ?? 1,
            fillColor: props.fillColor ?? 'transparent',
            geodesic: props.geodesic ?? false,
            clickable: props.clickable ?? true,
            zIndex: props.zIndex ?? 0,
            extra: props.extra ?? null,
            onClick: props.onClick ?? null,
        });
        bindProps(props, {
            points: (v) => { state.points = v; },
            holes: (v) => { state.holes = v ?? []; },
            strokeColor: (v) => { state.strokeColor = v ?? '#000000'; },
            strokeWidth: (v) => { state.strokeWidth = v ?? 1; },
            fillColor: (v) => { state.fillColor = v ?? 'transparent'; },
            geodesic: (v) => { state.geodesic = v ?? false; },
            clickable: (v) => { state.clickable = v ?? true; },
            zIndex: (v) => { state.zIndex = v ?? 0; },
            extra: (v) => { state.extra = v ?? null; },
            onClick: (v) => { state.onClick = v ?? null; },
        });
        return () => h(PolygonWithState, { state });
    },
});

/**
 * Registers a single polygon: `:state`, `:points` (with optional `:holes`), or
 * `:bounds`. Mirrors `PolygonComponent.kt#Polygon(state)`,
 * `Polygon(points, ...)` and `Polygon(bounds, ...)`.
 */
export const Polygon = defineComponent({
    name: 'Polygon',
    inheritAttrs: false,
    props: {
        ...polygonCommonProps,
        state: Object as PropType<PolygonState>,
        points: Array as PropType<GeoPoint[]>,
        holes: Array as PropType<GeoPoint[][]>,
        bounds: Object as PropType<GeoRectBounds>,
    },
    setup(props) {
        return () => {
            if (props.state !== undefined) return h(PolygonWithState, { state: rawState(props.state) });
            const { state: _state, points, bounds, holes, ...rest } = props;
            if (points) return h(PolygonFromPointsProps, { ...rest, points, holes });
            const ring = bounds ? boundsRing(bounds) : null;
            if (!ring) return null;
            return h(PolygonFromPointsProps, { ...rest, points: ring });
        };
    },
}) as unknown as SdkComponent<PolygonProps>;
