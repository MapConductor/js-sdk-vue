import { defineComponent, h, watch, type PropType } from 'vue';
import type { SdkComponent, RectangleProps, RectanglesProps } from './ComponentProps';
import {
    createRectangleState,
    type GeoRectBounds,
    type OnRectangleEventHandler,
    type RectangleState,
    type Serializable,
} from '@mapconductor/js-sdk-core';
import { useMapViewScope } from './MapViewScope';
import { Polygon } from './Polygon';
import { usePolygonCollection } from './PolygonCollection';
import { rawState } from './rawState';

const rectanglePolygon = (state: RectangleState) => state.polygon;

const rectangleBoundsProps = {
    bounds: { type: Object as PropType<GeoRectBounds>, required: true as const },
    id: String as PropType<string | null>,
    strokeColor: String,
    strokeWidth: Number,
    fillColor: String,
    clickable: { type: Boolean, default: undefined },
    zIndex: Number,
    extra: { type: null as unknown as PropType<Serializable | null> },
    onClick: Function as PropType<OnRectangleEventHandler | null>,
};

/**
 * The state behind `<Rectangle :bounds>`: made once, then each prop that
 * changes is assigned to it, so the rectangle changes in place. `id` is read once.
 */
const RectangleFromBoundsProps = defineComponent({
    name: 'RectangleFromBoundsProps',
    inheritAttrs: false,
    props: rectangleBoundsProps,
    setup(props) {
        const state = createRectangleState({
            bounds: props.bounds,
            id: props.id,
            strokeColor: props.strokeColor,
            strokeWidth: props.strokeWidth,
            fillColor: props.fillColor,
            clickable: props.clickable,
            zIndex: props.zIndex,
            extra: props.extra ?? null,
            onClick: props.onClick ?? null,
        });
        // Each assignment skips a value the state already has, as in js-sdk-react.
        // Assigning bounds with the same corners redraws nothing: the polygon
        // compares the points it is given with the ones it has.
        watch(() => props.bounds, (v) => { state.bounds = v; });
        watch(() => props.strokeColor ?? '#000000', (v) => { if (state.strokeColor !== v) state.strokeColor = v; });
        watch(() => props.strokeWidth ?? 1, (v) => { if (state.strokeWidth !== v) state.strokeWidth = v; });
        watch(() => props.fillColor ?? 'transparent', (v) => { if (state.fillColor !== v) state.fillColor = v; });
        watch(() => props.clickable ?? true, (v) => { if (state.clickable !== v) state.clickable = v; });
        watch(() => props.zIndex ?? 0, (v) => { if (state.zIndex !== v) state.zIndex = v; });
        watch(() => props.extra ?? null, (v) => { if (state.extra !== v) state.extra = v; });
        watch(() => props.onClick ?? null, (v) => { state.onClick = v; });
        return () => h(Polygon, { state: state.polygon });
    },
});

/**
 * Puts a rectangle on the map. With `:state`, assigning its properties
 * (`bounds` among them) changes it in place; with `:bounds` and the other
 * props, a state is made once and each changed prop is assigned to it.
 * Mirrors `RectangleComponent.kt#Rectangle(state)` and
 * `RectangleComponent.kt#Rectangle(bounds, ...)`. It is drawn as a polygon.
 */
export const Rectangle = defineComponent({
    name: 'Rectangle',
    inheritAttrs: false,
    props: {
        ...rectangleBoundsProps,
        state: Object as PropType<RectangleState>,
        bounds: Object as PropType<GeoRectBounds>,
    },
    setup(props) {
        return () => {
            if (props.state !== undefined) return h(Polygon, { state: rawState(props.state).polygon });
            if (props.bounds === undefined) return null;
            const { state: _state, ...rest } = props;
            return h(RectangleFromBoundsProps, { ...rest, bounds: props.bounds });
        };
    },
}) as unknown as SdkComponent<RectangleProps>;

/**
 * Efficiently add many rectangles without one component per rectangle, as
 * `<Polygons>` does for polygons. Mirrors `RectangleComponent.kt#Rectangles(states)`.
 */
export const Rectangles = defineComponent({
    name: 'Rectangles',
    inheritAttrs: false,
    props: {
        states: { type: Object as PropType<Iterable<RectangleState>>, required: true },
        onAddStart: Function as PropType<(total: number) => void>,
        onAddProgress: Function as PropType<(added: number, total: number) => void>,
        onAddEnd: Function as PropType<(total: number) => void>,
    },
    setup(props) {
        const { polygonCollector } = useMapViewScope();
        usePolygonCollection(polygonCollector, () => props.states, rectanglePolygon, () => ({
            onAddStart: props.onAddStart,
            onAddProgress: props.onAddProgress,
            onAddEnd: props.onAddEnd,
        }));
        return () => null;
    },
}) as unknown as SdkComponent<RectanglesProps>;
