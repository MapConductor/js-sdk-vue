import { defineComponent, h, onScopeDispose, watch, type PropType } from 'vue';
import type { SdkComponent, MarkerProps, MarkersProps } from './ComponentProps';
import { useMapViewScope } from './MapViewScope';
import { useAddProgress } from './AddProgress';
import { OwnedOverlays } from './OwnedOverlays';
import { registerState } from './registerState';
import { bindProps } from './bindProps';
import { rawState, rawStates } from './rawState';
import {
  createMarkerState,
  type MarkerState,
  type Serializable,
  type MarkerAnimation,
  type MarkerIcon,
  type OnMarkerEventHandler,
  type GeoPoint,
} from '@mapconductor/js-sdk-core';

/** Registers a single marker. Mirrors `MarkerCompose.kt#Marker(state)`. */
const MarkerWithState = defineComponent({
    name: 'MarkerWithState',
    inheritAttrs: false,
    props: {
        state: { type: Object as PropType<MarkerState>, required: true },
    },
    setup(props) {
        const { markerCollector } = useMapViewScope();
        registerState(markerCollector, () => props.state);
        return () => null;
    },
});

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
export const Markers = defineComponent({
    name: 'Markers',
    inheritAttrs: false,
    props: {
        states: { type: Object as PropType<Iterable<MarkerState>>, required: true },
        onAddStart: Function as PropType<(total: number) => void>,
        onAddProgress: Function as PropType<(added: number, total: number) => void>,
        onAddEnd: Function as PropType<(total: number) => void>,
    },
    setup(props) {
        const { markerCollector } = useMapViewScope();
        const trackAdd = useAddProgress(() => ({
            onAddStart: props.onAddStart,
            onAddProgress: props.onAddProgress,
            onAddEnd: props.onAddEnd,
        }));
        const owned = new OwnedOverlays(markerCollector, syncMarkerState);

        watch(() => props.states, (states) => {
            const { added, removedIds } = owned.set(rawStates(states));
            trackAdd(added, removedIds, owned.size);
        }, { immediate: true, deep: 1 });

        // Remove only our own markers, never the whole collection.
        onScopeDispose(() => owned.clear());
        return () => null;
    },
}) as unknown as SdkComponent<MarkersProps>;

function syncMarkerState(target: MarkerState, source: MarkerState): void {
    if (!target.position.equals(source.position)) target.position = source.position;
    if (target.extra !== source.extra) target.extra = source.extra;
    if (target.icon !== source.icon) target.icon = source.icon;
    if (target.animation !== source.animation) target.animation = source.animation;
    if (target.clickable !== source.clickable) target.clickable = source.clickable;
    if (target.draggable !== source.draggable) target.draggable = source.draggable;
    if (target.zIndex !== source.zIndex) target.zIndex = source.zIndex;
    if (target.onClick !== source.onClick) target.onClick = source.onClick;
    if (target.onDragStart !== source.onDragStart) target.onDragStart = source.onDragStart;
    if (target.onDrag !== source.onDrag) target.onDrag = source.onDrag;
    if (target.onDragEnd !== source.onDragEnd) target.onDragEnd = source.onDragEnd;
    if (target.onAnimateStart !== source.onAnimateStart) target.onAnimateStart = source.onAnimateStart;
    if (target.onAnimateEnd !== source.onAnimateEnd) target.onAnimateEnd = source.onAnimateEnd;
    if (target.onAdded !== source.onAdded) target.onAdded = source.onAdded;
}

const markerPositionProps = {
    position: { type: Object as PropType<GeoPoint>, required: true as const },
    id: String as PropType<string | null>,
    zIndex: Number as PropType<number | null>,
    clickable: { type: Boolean, default: undefined },
    draggable: { type: Boolean, default: undefined },
    icon: Object as PropType<MarkerIcon | null>,
    animation: String as PropType<MarkerAnimation | null>,
    extra: { type: null as unknown as PropType<Serializable | null> },
    onClick: Function as PropType<OnMarkerEventHandler | null>,
    onDragStart: Function as PropType<OnMarkerEventHandler | null>,
    onDrag: Function as PropType<OnMarkerEventHandler | null>,
    onDragEnd: Function as PropType<OnMarkerEventHandler | null>,
    onAnimateStart: Function as PropType<OnMarkerEventHandler | null>,
    onAnimateEnd: Function as PropType<OnMarkerEventHandler | null>,
};

/**
 * Creates a MarkerState from props once, then assigns each prop that changes.
 * Mirrors `MarkerCompose.kt#Marker(position, ...)`.
 */
const MarkerFromPositionProps = defineComponent({
    name: 'MarkerFromPositionProps',
    inheritAttrs: false,
    props: markerPositionProps,
    setup(props) {
        const state = createMarkerState({
            position: props.position,
            id: props.id,
            zIndex: props.zIndex ?? null,
            clickable: props.clickable ?? true,
            draggable: props.draggable ?? false,
            icon: props.icon ?? null,
            animation: props.animation ?? null,
            extra: props.extra ?? null,
            onClick: props.onClick ?? null,
            onDragStart: props.onDragStart ?? null,
            onDrag: props.onDrag ?? null,
            onDragEnd: props.onDragEnd ?? null,
            onAnimateStart: props.onAnimateStart ?? null,
            onAnimateEnd: props.onAnimateEnd ?? null,
        });
        bindProps(props, {
            position: (v) => { state.position = v; },
            clickable: (v) => state.setClickable(v ?? true),
            draggable: (v) => state.setDraggable(v ?? false),
            icon: (v) => state.setIcon(v ?? null),
            zIndex: (v) => state.setZIndex(v ?? null),
            animation: (v) => { state.animation = v ?? null; },
            extra: (v) => { state.extra = v ?? null; },
            onClick: (v) => { state.onClick = v ?? null; },
            onDragStart: (v) => { state.onDragStart = v ?? null; },
            onDrag: (v) => { state.onDrag = v ?? null; },
            onDragEnd: (v) => { state.onDragEnd = v ?? null; },
            onAnimateStart: (v) => { state.onAnimateStart = v ?? null; },
            onAnimateEnd: (v) => { state.onAnimateEnd = v ?? null; },
        });
        return () => h(MarkerWithState, { state });
    },
});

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
export const Marker = defineComponent({
    name: 'Marker',
    inheritAttrs: false,
    props: {
        state: Object as PropType<MarkerState>,
        ...markerPositionProps,
        position: Object as PropType<GeoPoint>,
    },
    setup(props) {
        return () => {
            if (props.state !== undefined) return h(MarkerWithState, { state: rawState(props.state) });
            if (props.position === undefined) return null;
            const { state: _state, ...rest } = props;
            return h(MarkerFromPositionProps, { ...rest, position: props.position });
        };
    },
}) as unknown as SdkComponent<MarkerProps>;
