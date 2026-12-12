import { inject, provide, type InjectionKey } from 'vue';
import {
  OverlayCollector,
  type MarkerState,
  MarkerOverlay,
  type CircleState,
  circleMutations,
  CircleOverlay,
  type PolylineState,
  polylineMutations,
  PolylineOverlay,
  type PolygonState,
  polygonMutations,
  PolygonOverlay,
  type GroundImageState,
  GroundImageOverlay,
  type RasterLayerState,
  RasterLayerOverlay,
  type MapOverlayInterface,
  MapOverlayRegistry,
} from '@mapconductor/js-sdk-core';
import type { InfoBubbleEntry } from './info/InfoBubbleEntry';
import { MarkerAnimationStore } from './marker/MarkerAnimationStore';

/**
 * 1 つのマップに載るオーバーレイのコレクタ一式。
 *
 * js-sdk-react の `MapViewScope` とクラス部分は同一（VUE_PORT.md「当面の重複」）。
 */
export class MapViewScope {
  readonly markerCollector = new OverlayCollector<MarkerState>();
  readonly markerAnimationStore = new MarkerAnimationStore();
  readonly circleCollector = new OverlayCollector<CircleState>(circleMutations);
  readonly polylineCollector = new OverlayCollector<PolylineState>(polylineMutations);
  readonly polygonCollector = new OverlayCollector<PolygonState>(polygonMutations);
  readonly groundImageCollector = new OverlayCollector<GroundImageState>();
  readonly rasterLayerCollector = new OverlayCollector<RasterLayerState>();
  readonly bubbleCollector = new OverlayCollector<InfoBubbleEntry>();

  /**
   * このスコープの全オーバーレイ種別についてブリッジを登録済みの
   * `MapOverlayRegistry` を作る。Android SDK の `MapViewScope.buildRegistry()` に当たる。
   */
  buildRegistry(): MapOverlayRegistry {
    const registry = new MapOverlayRegistry();
    registry.register(new MarkerOverlay(this.markerCollector) as MapOverlayInterface<unknown>);
    registry.register(new CircleOverlay(this.circleCollector) as MapOverlayInterface<unknown>);
    registry.register(new PolylineOverlay(this.polylineCollector) as MapOverlayInterface<unknown>);
    registry.register(new PolygonOverlay(this.polygonCollector) as MapOverlayInterface<unknown>);
    registry.register(new GroundImageOverlay(this.groundImageCollector) as MapOverlayInterface<unknown>);
    registry.register(new RasterLayerOverlay(this.rasterLayerCollector) as MapOverlayInterface<unknown>);
    return registry;
  }
}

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
