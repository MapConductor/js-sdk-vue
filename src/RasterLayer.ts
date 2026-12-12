import { defineComponent, h, type PropType } from 'vue';
import type { SdkComponent, RasterLayerProps } from './ComponentProps';
import { useMapViewScope } from './MapViewScope';
import { registerState } from './registerState';
import { bindProps } from './bindProps';
import { rawState } from './rawState';
import {
  createRasterLayerState,
  type RasterLayerState,
  type RasterLayerSource,
} from '@mapconductor/js-sdk-core';

const DEFAULT_RASTER_LAYER_USER_AGENT = 'MapConductor/RasterLayerAgent(https://mapconductor.com)';

/** Registers a raster tile layer. Mirrors `RasterLayerComponent.kt#RasterLayer(state)`. */
const RasterLayerWithState = defineComponent({
    name: 'RasterLayerWithState',
    inheritAttrs: false,
    props: {
        state: { type: Object as PropType<RasterLayerState>, required: true },
    },
    setup(props) {
        const { rasterLayerCollector } = useMapViewScope();
        registerState(rasterLayerCollector, () => props.state);
        return () => null;
    },
});

const rasterLayerSourceProps = {
    source: { type: Object as PropType<RasterLayerSource>, required: true as const },
    opacity: Number,
    visible: { type: Boolean, default: undefined },
    zIndex: Number,
    userAgent: String,
    id: String as PropType<string | null>,
    extraHeaders: Object as PropType<Record<string, string> | null>,
    debug: { type: Boolean, default: undefined },
};

const RasterLayerFromSourceProps = defineComponent({
    name: 'RasterLayerFromSourceProps',
    inheritAttrs: false,
    props: rasterLayerSourceProps,
    setup(props) {
        const state = createRasterLayerState({
            source: props.source,
            opacity: props.opacity ?? 1.0,
            visible: props.visible ?? true,
            zIndex: props.zIndex ?? 0,
            userAgent: props.userAgent ?? DEFAULT_RASTER_LAYER_USER_AGENT,
            id: props.id,
            extraHeaders: props.extraHeaders ?? null,
            debug: props.debug ?? false,
        });
        bindProps(props, {
            source: (v) => { state.source = v; },
            opacity: (v) => { state.opacity = v ?? 1.0; },
            visible: (v) => { state.visible = v ?? true; },
            zIndex: (v) => { state.zIndex = v ?? 0; },
            userAgent: (v) => { state.userAgent = v ?? DEFAULT_RASTER_LAYER_USER_AGENT; },
            extraHeaders: (v) => { state.extraHeaders = v ?? null; },
            debug: (v) => { state.debug = v ?? false; },
        });
        return () => h(RasterLayerWithState, { state });
    },
});

/**
 * Registers a raster tile layer: `:state`, or `:source` and the other props.
 * Mirrors `RasterLayerComponent.kt#RasterLayer(state)` and `RasterLayer(source, ...)`.
 */
export const RasterLayer = defineComponent({
    name: 'RasterLayer',
    inheritAttrs: false,
    props: {
        ...rasterLayerSourceProps,
        state: Object as PropType<RasterLayerState>,
        source: Object as PropType<RasterLayerSource>,
    },
    setup(props) {
        return () => {
            if (props.state !== undefined) return h(RasterLayerWithState, { state: rawState(props.state) });
            if (props.source === undefined) return null;
            const { state: _state, ...rest } = props;
            return h(RasterLayerFromSourceProps, { ...rest, source: props.source });
        };
    },
}) as unknown as SdkComponent<RasterLayerProps>;
