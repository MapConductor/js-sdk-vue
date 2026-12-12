import { defineComponent, h, onScopeDispose, watch, type PropType } from 'vue';
import type { SdkComponent, CircleProps, CirclesProps } from './ComponentProps';
import { useMapViewScope } from './MapViewScope';
import { OwnedOverlays } from './OwnedOverlays';
import { useAddProgress } from './AddProgress';
import { useOverlayTileActivity } from './OverlayTileActivity';
import { registerState } from './registerState';
import { bindProps } from './bindProps';
import { rawState, rawStates } from './rawState';
import {
  createCircleState,
  type CircleState,
  type OnCircleEventHandler,
  type GeoPoint,
  type Serializable,
} from '@mapconductor/js-sdk-core';

/** Registers a single circle. Mirrors `CircleCompose.kt#Circle(state)`. */
const CircleWithState = defineComponent({
    name: 'CircleWithState',
    inheritAttrs: false,
    props: {
        state: { type: Object as PropType<CircleState>, required: true },
    },
    setup(props) {
        const { circleCollector } = useMapViewScope();
        registerState(circleCollector, () => props.state);
        return () => null;
    },
});

/**
 * Efficiently registers many circles without one component per circle.
 * Mirrors `CircleCompose.kt#Circles(states)` and js-sdk-react's `<Circles>`.
 *
 * Only this instance's ids are added and removed, so several `<Circles>` and
 * `<Circle>` can share one map; unmounting removes this instance's circles
 * and no others.
 */
export const Circles = defineComponent({
    name: 'Circles',
    inheritAttrs: false,
    props: {
        states: { type: Object as PropType<Iterable<CircleState>>, required: true },
        onAddStart: Function as PropType<(total: number) => void>,
        onAddProgress: Function as PropType<(added: number, total: number) => void>,
        onAddEnd: Function as PropType<(total: number) => void>,
    },
    setup(props) {
        const { circleCollector } = useMapViewScope();
        const owned = new OwnedOverlays(circleCollector, syncCircleState);
        const trackAdd = useAddProgress(() => ({
            onAddStart: props.onAddStart,
            onAddProgress: props.onAddProgress,
            onAddEnd: props.onAddEnd,
        }), useOverlayTileActivity('circle'));

        watch(() => props.states, (states) => {
            const { added, removedIds } = owned.set(rawStates(states));
            trackAdd(added, removedIds, owned.size);
        }, { immediate: true, deep: 1 });

        onScopeDispose(() => owned.clear());
        return () => null;
    },
}) as unknown as SdkComponent<CirclesProps>;

function syncCircleState(target: CircleState, source: CircleState): void {
    if (target.center !== source.center) target.center = source.center;
    if (target.radiusMeters !== source.radiusMeters) target.radiusMeters = source.radiusMeters;
    if (target.strokeColor !== source.strokeColor) target.strokeColor = source.strokeColor;
    if (target.strokeWidth !== source.strokeWidth) target.strokeWidth = source.strokeWidth;
    if (target.fillColor !== source.fillColor) target.fillColor = source.fillColor;
    if (target.geodesic !== source.geodesic) target.geodesic = source.geodesic;
    if (target.clickable !== source.clickable) target.clickable = source.clickable;
    if (target.zIndex !== source.zIndex) target.zIndex = source.zIndex;
    if (target.extra !== source.extra) target.extra = source.extra;
    if (target.onClick !== source.onClick) target.onClick = source.onClick;
    if (target.onAdded !== source.onAdded) target.onAdded = source.onAdded;
}

const circlePositionProps = {
    center: { type: Object as PropType<GeoPoint>, required: true as const },
    radiusMeters: { type: Number, required: true as const },
    id: String as PropType<string | null>,
    strokeColor: String,
    strokeWidth: Number,
    fillColor: String,
    zIndex: Number as PropType<number | null>,
    geodesic: { type: Boolean, default: undefined },
    clickable: { type: Boolean, default: undefined },
    extra: { type: null as unknown as PropType<Serializable | null> },
    onClick: Function as PropType<OnCircleEventHandler | null>,
};

const CircleFromPositionProps = defineComponent({
    name: 'CircleFromPositionProps',
    inheritAttrs: false,
    props: circlePositionProps,
    setup(props) {
        const state = createCircleState({
            center: props.center,
            radiusMeters: props.radiusMeters,
            id: props.id,
            strokeColor: props.strokeColor ?? '#FF0000',
            strokeWidth: props.strokeWidth ?? 1,
            fillColor: props.fillColor ?? 'rgba(255,255,255,0.5)',
            zIndex: props.zIndex ?? null,
            geodesic: props.geodesic ?? true,
            clickable: props.clickable ?? true,
            extra: props.extra ?? null,
            onClick: props.onClick ?? null,
        });
        bindProps(props, {
            center: (v) => { state.center = v; },
            radiusMeters: (v) => { state.radiusMeters = v; },
            strokeColor: (v) => { state.strokeColor = v ?? '#FF0000'; },
            strokeWidth: (v) => { state.strokeWidth = v ?? 1; },
            fillColor: (v) => { state.fillColor = v ?? 'rgba(255,255,255,0.5)'; },
            zIndex: (v) => { state.zIndex = v ?? null; },
            geodesic: (v) => { state.geodesic = v ?? true; },
            clickable: (v) => { state.clickable = v ?? true; },
            extra: (v) => { state.extra = v ?? null; },
            onClick: (v) => { state.onClick = v ?? null; },
        });
        return () => h(CircleWithState, { state });
    },
});

/**
 * Registers a single circle: either `:state` or `:center` + `:radius-meters`
 * and the other props. Mirrors `CircleCompose.kt#Circle(state)` and
 * `CircleCompose.kt#Circle(center, ...)`.
 */
export const Circle = defineComponent({
    name: 'Circle',
    inheritAttrs: false,
    props: {
        state: Object as PropType<CircleState>,
        ...circlePositionProps,
        center: Object as PropType<GeoPoint>,
        radiusMeters: Number,
    },
    setup(props) {
        return () => {
            if (props.state !== undefined) return h(CircleWithState, { state: rawState(props.state) });
            if (props.center === undefined || props.radiusMeters === undefined) return null;
            const { state: _state, ...rest } = props;
            return h(CircleFromPositionProps, { ...rest, center: props.center, radiusMeters: props.radiusMeters });
        };
    },
}) as unknown as SdkComponent<CircleProps>;
