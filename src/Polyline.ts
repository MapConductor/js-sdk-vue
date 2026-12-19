import { computed, defineComponent, h, onScopeDispose, watch, type PropType } from 'vue';
import type { SdkComponent, PolylineProps, PolylinesProps } from './ComponentProps';
import { useMapViewScope } from './MapViewScope';
import { useAddProgress } from './AddProgress';
import { useOverlayTileActivity } from './OverlayTileActivity';
import { registerState } from './registerState';
import { rawState, rawStates } from './rawState';
import {
  createPolylineState,
  type PolylineState,
  type OnPolylineEventHandler,
  type GeoPoint,
  type GeoRectBounds,
  type Serializable,
  OwnedOverlays,
  syncPolylineState,
  boundsRing,
} from '@mapconductor/js-sdk-core';

/** Registers a single polyline. Mirrors `PolylineComponent.kt#Polyline(state)`. */
const PolylineWithState = defineComponent({
    name: 'PolylineWithState',
    inheritAttrs: false,
    props: {
        state: { type: Object as PropType<PolylineState>, required: true },
    },
    setup(props) {
        const { polylineCollector } = useMapViewScope();
        registerState(polylineCollector, () => props.state);
        return () => null;
    },
});

/**
 * Efficiently registers many polylines without one component per polyline.
 * Mirrors `PolylineComponent.kt#Polylines(states)` and js-sdk-react's `<Polylines>`.
 */
export const Polylines = defineComponent({
    name: 'Polylines',
    inheritAttrs: false,
    props: {
        states: { type: Object as PropType<Iterable<PolylineState>>, required: true },
        onAddStart: Function as PropType<(total: number) => void>,
        onAddProgress: Function as PropType<(added: number, total: number) => void>,
        onAddEnd: Function as PropType<(total: number) => void>,
    },
    setup(props) {
        const { polylineCollector } = useMapViewScope();
        const owned = new OwnedOverlays(polylineCollector, syncPolylineState);
        const trackAdd = useAddProgress(() => ({
            onAddStart: props.onAddStart,
            onAddProgress: props.onAddProgress,
            onAddEnd: props.onAddEnd,
        }), useOverlayTileActivity('polyline'));

        watch(() => props.states, (states) => {
            const { added, removedIds } = owned.set(rawStates(states));
            trackAdd(added, removedIds, owned.size);
        }, { immediate: true, deep: 1 });

        onScopeDispose(() => owned.clear());
        return () => null;
    },
}) as unknown as SdkComponent<PolylinesProps>;

const polylineCommonProps = {
    id: String as PropType<string | null>,
    strokeColor: String,
    strokeWidth: Number,
    geodesic: { type: Boolean, default: undefined },
    clickable: { type: Boolean, default: undefined },
    zIndex: Number,
    extra: { type: null as unknown as PropType<Serializable | null> },
    onClick: Function as PropType<OnPolylineEventHandler | null>,
};

/**
 * As in js-sdk-react, a polyline made from props is made again whenever a prop
 * changes (same id, so the map replaces it), rather than changed in place.
 */
const PolylineFromPointsProps = defineComponent({
    name: 'PolylineFromPointsProps',
    inheritAttrs: false,
    props: {
        ...polylineCommonProps,
        points: { type: Array as PropType<GeoPoint[]>, required: true },
    },
    setup(props) {
        const state = computed(() => createPolylineState({
            points: props.points,
            id: props.id,
            strokeColor: props.strokeColor ?? '#000000',
            strokeWidth: props.strokeWidth ?? 1,
            geodesic: props.geodesic ?? false,
            clickable: props.clickable ?? true,
            zIndex: props.zIndex ?? 0,
            extra: props.extra ?? null,
            onClick: props.onClick ?? null,
        }));
        return () => h(PolylineWithState, { state: state.value });
    },
});

/**
 * Registers a single polyline: `:state`, `:points`, or `:bounds` (drawn as the
 * rectangle's outline). Mirrors `PolylineComponent.kt#Polyline(state)`,
 * `Polyline(points, ...)` and `Polyline(bounds, ...)`.
 */
export const Polyline = defineComponent({
    name: 'Polyline',
    inheritAttrs: false,
    props: {
        ...polylineCommonProps,
        state: Object as PropType<PolylineState>,
        points: Array as PropType<GeoPoint[]>,
        bounds: Object as PropType<GeoRectBounds>,
    },
    setup(props) {
        return () => {
            if (props.state !== undefined) return h(PolylineWithState, { state: rawState(props.state) });
            const { state: _state, points, bounds, ...rest } = props;
            const ring = points ?? (bounds ? boundsRing(bounds) : null);
            if (!ring) return null;
            return h(PolylineFromPointsProps, { ...rest, points: ring });
        };
    },
}) as unknown as SdkComponent<PolylineProps>;
