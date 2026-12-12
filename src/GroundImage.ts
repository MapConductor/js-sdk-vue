import { defineComponent, h, type PropType } from 'vue';
import type { SdkComponent, GroundImageProps } from './ComponentProps';
import { useMapViewScope } from './MapViewScope';
import { registerState } from './registerState';
import { bindProps } from './bindProps';
import { rawState } from './rawState';
import {
  createGroundImageState,
  GROUND_IMAGE_DEFAULT_TILE_SIZE,
  type GroundImageState,
  type OnGroundImageEventHandler,
  type GeoRectBounds,
  type Serializable,
} from '@mapconductor/js-sdk-core';

/** Registers a ground image overlay. Mirrors `GroundImageComponent.kt#GroundImage(state)`. */
const GroundImageWithState = defineComponent({
    name: 'GroundImageWithState',
    inheritAttrs: false,
    props: {
        state: { type: Object as PropType<GroundImageState>, required: true },
    },
    setup(props) {
        const { groundImageCollector } = useMapViewScope();
        registerState(groundImageCollector, () => props.state);
        return () => null;
    },
});

const groundImageBoundsProps = {
    bounds: { type: Object as PropType<GeoRectBounds>, required: true as const },
    imageUrl: { type: String, required: true as const },
    opacity: Number,
    tileSize: Number,
    clickable: { type: Boolean, default: undefined },
    id: String as PropType<string | null>,
    extra: { type: null as unknown as PropType<Serializable | null> },
    onClick: Function as PropType<OnGroundImageEventHandler | null>,
};

const GroundImageFromBoundsProps = defineComponent({
    name: 'GroundImageFromBoundsProps',
    inheritAttrs: false,
    props: groundImageBoundsProps,
    setup(props) {
        const state = createGroundImageState({
            bounds: props.bounds,
            imageUrl: props.imageUrl,
            opacity: props.opacity ?? 1.0,
            tileSize: props.tileSize,
            clickable: props.clickable ?? true,
            id: props.id,
            extra: props.extra ?? null,
            onClick: props.onClick ?? null,
        });
        bindProps(props, {
            bounds: (v) => { state.bounds = v; },
            imageUrl: (v) => { state.imageUrl = v; },
            opacity: (v) => { state.opacity = v ?? 1.0; },
            tileSize: (v) => { state.tileSize = v ?? GROUND_IMAGE_DEFAULT_TILE_SIZE; },
            clickable: (v) => { state.clickable = v ?? true; },
            extra: (v) => { state.extra = v ?? null; },
            onClick: (v) => { state.onClick = v ?? null; },
        });
        return () => h(GroundImageWithState, { state });
    },
});

/**
 * Registers a ground image overlay: `:state`, or `:bounds` + `:image-url` and
 * the other props. Mirrors `GroundImageComponent.kt#GroundImage(state)` and
 * `GroundImage(bounds, image, ...)` (the web uses imageUrl instead of a Drawable).
 */
export const GroundImage = defineComponent({
    name: 'GroundImage',
    inheritAttrs: false,
    props: {
        ...groundImageBoundsProps,
        state: Object as PropType<GroundImageState>,
        bounds: Object as PropType<GeoRectBounds>,
        imageUrl: String,
    },
    setup(props) {
        return () => {
            if (props.state !== undefined) return h(GroundImageWithState, { state: rawState(props.state) });
            if (props.bounds === undefined || props.imageUrl === undefined) return null;
            const { state: _state, ...rest } = props;
            return h(GroundImageFromBoundsProps, { ...rest, bounds: props.bounds, imageUrl: props.imageUrl });
        };
    },
}) as unknown as SdkComponent<GroundImageProps>;
