import { defineComponent, inject, provide, type InjectionKey, type PropType } from 'vue';
import type { SdkComponent, DefaultSlot, MapServiceRegistryProviderProps } from '../ComponentProps';
import { EmptyMapServiceRegistry, type MapServiceRegistry } from '@mapconductor/js-sdk-core';

/**
 * 現在スコープにあるサービスレジストリ。
 *
 * android-sdk の `LocalMapServiceRegistry`、ios-sdk の `MapServiceRegistryScope.current`、
 * js-sdk-react の `MapServiceRegistryContext` に対応する。
 *
 * マーカーコレクタ等とは**別のキー**にしてあるのが要点で、`MarkerClusterGroup` のように
 * 子のために自前の `MapViewScope` を作るコンポーネントの内側でも、レジストリはマップの
 * ものが見え続ける。
 */
const MapServiceRegistryKey: InjectionKey<MapServiceRegistry> = Symbol('MapConductorMapServiceRegistry');

/** 各 `vue-for-*` のマップビューが、自分の `state.serviceRegistry` を子へ供給する。 */
export function provideMapServiceRegistry(registry: MapServiceRegistry | null | undefined): void {
  provide(MapServiceRegistryKey, registry ?? EmptyMapServiceRegistry);
}

/** js-sdk-react の `<MapServiceRegistryProvider>` に当たるコンポーネント版。 */
export const MapServiceRegistryProvider = defineComponent({
  name: 'MapServiceRegistryProvider',
  props: {
    registry: { type: Object as PropType<MapServiceRegistry | null>, default: null },
  },
  setup(props, { slots }) {
    provideMapServiceRegistry(props.registry);
    return () => slots.default?.();
  },
}) as unknown as SdkComponent<MapServiceRegistryProviderProps, DefaultSlot>;

/**
 * スコープ内のレジストリを取得する。マップの外では `EmptyMapServiceRegistry`
 * （`get()` が常に null）を返す。
 */
export function useMapServiceRegistry(): MapServiceRegistry {
  return inject(MapServiceRegistryKey, EmptyMapServiceRegistry);
}
