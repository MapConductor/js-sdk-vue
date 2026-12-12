import { computed, defineComponent, h, onScopeDispose, shallowRef, type PropType } from 'vue';
import type { SdkComponent, MapAttributionOverlayProps } from './ComponentProps';
import {
  resolveAttributionRules,
  resolveRasterAttributions,
  type AttributionRule,
  type MapCameraPosition,
  type RasterLayerState,
} from '@mapconductor/js-sdk-core';
import type { MapViewScope } from './MapViewScope';

/**
 * The map's attribution line: the design's rules and every visible raster
 * layer's, for the current camera. Same markup as js-sdk-react's
 * `MapAttributionOverlay` (`.mc-map-attribution`).
 */
export const MapAttributionOverlay = defineComponent({
  name: 'MapAttributionOverlay',
  props: {
    scope: { type: Object as PropType<MapViewScope>, required: true },
    camera: { type: Object as PropType<MapCameraPosition>, required: true },
    designAttributionRules: { type: Array as PropType<readonly AttributionRule[]>, default: () => [] },
  },
  setup(props) {
    const states = shallowRef<RasterLayerState[]>(props.scope.rasterLayerCollector.values());
    onScopeDispose(props.scope.rasterLayerCollector.subscribe((map) => {
      states.value = Array.from(map.values());
    }));

    const attributions = computed(() => {
      const resolved = [
        ...resolveAttributionRules(props.designAttributionRules, props.camera),
        ...resolveRasterAttributions(
          states.value.filter((state) => state.visible).map((state) => state.source),
          props.camera,
        ),
      ];
      return Array.from(new Set(resolved));
    });

    return () => {
      if (attributions.value.length === 0) return null;
      return h(
        'div',
        {
          class: 'mc-map-attribution',
          role: 'note',
          // A `style` given to this component falls through onto this element
          // and wins, as js-sdk-react's `style` prop does.
          style: {
              position: 'absolute',
              right: '4px',
              bottom: 0,
              zIndex: 1000,
              maxWidth: 'calc(100% - 8px)',
              padding: '2px 5px',
              background: 'rgba(255, 255, 255, 0.85)',
              color: '#222',
              font: '10px/1.35 sans-serif',
              textAlign: 'right',
              pointerEvents: 'auto',
          },
        },
        attributions.value.flatMap((attribution, index) => [
          ...(index > 0 ? [' | '] : []),
          h('span', { key: attribution, innerHTML: attribution }),
        ]),
      );
    };
  },
}) as unknown as SdkComponent<MapAttributionOverlayProps>;
