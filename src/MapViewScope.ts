import { inject, provide, type InjectionKey } from 'vue';
import { MapViewScope as CoreMapViewScope } from '@mapconductor/js-sdk-core';
import type { InfoBubbleEntry } from './info/InfoBubbleEntry';

/**
 * 1 つのマップに載るオーバーレイのコレクタ一式。js-sdk-core の `MapViewScope`
 * （Android の core の `MapViewScope`）に、Vue の吹き出しの型を与えたもの。
 */
export class MapViewScope extends CoreMapViewScope<InfoBubbleEntry> {}

const MapViewScopeKey: InjectionKey<MapViewScope> = Symbol('MapConductorMapViewScope');

/** 子へ `scope` を供給する。プロバイダのビューと、自前のスコープを持つ拡張が呼ぶ。 */
export function provideMapViewScope(scope: MapViewScope): void {
  provide(MapViewScopeKey, scope);
}

/** スコープを取得する。内部配線（`@mapconductor/js-sdk-vue/internal`）。 */
export function useMapViewScope(): MapViewScope {
  const scope = inject(MapViewScopeKey, null);
  if (!scope) throw new Error('useMapViewScope must be used within a MapViewScopeProvider');
  return scope;
}
