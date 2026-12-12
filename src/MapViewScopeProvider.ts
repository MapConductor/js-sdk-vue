import { defineComponent, type PropType } from 'vue';
import type { SdkComponent, DefaultSlot, MapViewScopeProviderProps } from './ComponentProps';
import { MapViewScope, provideMapViewScope } from './MapViewScope';

/** js-sdk-react の `<MapViewScopeProvider>` に当たるコンポーネント版。 */
export const MapViewScopeProvider = defineComponent({
  name: 'MapViewScopeProvider',
  props: {
    scope: { type: Object as PropType<MapViewScope>, required: true },
  },
  setup(props, { slots }) {
    provideMapViewScope(props.scope);
    return () => slots.default?.();
  },
}) as unknown as SdkComponent<MapViewScopeProviderProps, DefaultSlot>;
