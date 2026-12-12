import { computed, inject, provide, shallowReactive, type ComputedRef, type InjectionKey } from 'vue';
import type {
  MapDesignTypeInterface,
  MapViewControllerInterface,
  MapViewStateInterface,
} from '@mapconductor/js-sdk-core';

/**
 * プロバイダのビュー（MapLibreView, GoogleMapsView, ...）と SDK 内部の Vue
 * コンポーネントの間の配線。js-sdk-react の `MapContextValue` と同じ形。
 *
 * コントローラは公開しない（{@link MapContextInternal} 側に置く）。アプリケーション
 * コードは state オブジェクトを使うこと — mapViewState.moveCameraTo(),
 * markerState.setPosition(), ... — ネイティブへ触るなら getMapViewHolder()。
 *
 * 値は `shallowReactive` なので、computed / watch / テンプレートから読めば追随する。
 */
export interface MapContextValue {
  readonly isReady: boolean;

  /**
   * このマップの状態オブジェクト。カメラは `state.cameraPosition` から読む。
   * 変化を追いたい場合は `onCameraMove` / `onCameraMoveEnd` を使う。
   */
  readonly state: MapViewStateInterface<MapDesignTypeInterface<unknown>> | null;

  /**
   * 地図エンジンの初期化が完了したか。`onMapLoaded` が呼ばれる瞬間と同じ。
   * @internal 読むときは {@link useMapLoaded} を使う。
   */
  readonly isLoaded: boolean;
}

/**
 * プロバイダのビューと SDK 内部のコンポーネントだけが使う配線。**公開 API ではない。**
 */
export interface MapContextInternal {
  readonly controller: MapViewControllerInterface | null;
}

/**
 * プロバイダのビューが持ち、書き換える側の値。
 * @internal
 */
export interface MapContextSource {
  controller: MapViewControllerInterface | null;
  isReady: boolean;
  isLoaded: boolean;
  state: MapViewStateInterface<MapDesignTypeInterface<unknown>> | null;
}

/** @internal */
export const MapContextKey: InjectionKey<MapContextValue> = Symbol('MapConductorMapContext');

/**
 * プロバイダのビューが子へ供給する値を作る。戻り値のフィールドを書き換えると、
 * それを読んでいる子が追随する。**プロバイダのビュー専用。**
 */
export function createMapContextValue(initial: MapContextSource): MapContextSource {
  // controller / state は地図エンジンの生オブジェクトを抱えるので深い Proxy にしない。
  return shallowReactive({ ...initial });
}

/**
 * {@link createMapContextValue} で作った値を子へ供給する。React の
 * `<MapContext.Provider value>` に当たる。**プロバイダのビュー専用。**
 */
export function provideMapContext(value: MapContextSource): void {
  provide(MapContextKey, value);
}

/**
 * コンテキストから内部配線（{@link MapContextInternal}）を取り出す。**SDK 内部専用。**
 */
export function mapContextInternal(value: MapContextValue): MapContextInternal {
  return value as unknown as MapContextInternal;
}

/**
 * 現在のマップのコンテキスト。マップの外では null。
 * @internal
 */
export function useMapContext(): MapContextValue | null {
  return inject(MapContextKey, null);
}

/**
 * 地図エンジンの初期化が完了したかを返す。`onMapLoaded` が呼ばれる瞬間と同じで、
 * **そのイベントを「値」として読む**もの。js-sdk-react の `useMapLoaded()` に当たり、
 * Vue では `ComputedRef` を返す。
 */
export function useMapLoaded(): ComputedRef<boolean> {
  const context = inject(MapContextKey, null);
  if (!context) {
    throw new Error('useMapLoaded must be used within a map view');
  }
  return computed(() => context.isLoaded);
}
