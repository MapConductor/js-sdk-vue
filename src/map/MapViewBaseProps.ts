import type { PropType } from 'vue';
import type {
  CameraRestriction,
  GeoPoint,
  MapCameraPosition,
  MapDesignTypeInterface,
  MapViewStateInterface,
  MapViewStyle,
} from '@mapconductor/js-sdk-core';

export type OnMapLoadedHandler<TState> = (state: TState) => void;
export type OnMapEventHandler = (point: GeoPoint) => void;
export type OnCameraMoveHandler = (camera: MapCameraPosition) => void;

/**
 * 全プロバイダのマップビューが共通に受け取る props。js-sdk-react の
 * `MapViewBaseProps` と同じ名前・同じ意味。
 *
 * コールバックは prop として宣言してあるので、テンプレートでは
 * `@map-loaded` / `@map-click` / `@camera-move-end` のようにも書ける。
 * 地図の見た目は js-sdk-react と同じく `mapStyle`（要素自身の `style` とは別）。
 */
export interface MapViewBaseProps<
  TState extends MapViewStateInterface<MapDesignTypeInterface<unknown>>,
> {
  state: TState;
  mapStyle?: MapViewStyle | null;
  onStyleDiagnostics?: (diagnostics: readonly string[]) => void;
  onMapLoaded?: OnMapLoadedHandler<TState>;
  onMapClick?: OnMapEventHandler;
  onMapLongClick?: OnMapEventHandler;
  onCameraMoveStart?: OnCameraMoveHandler;
  onCameraMove?: OnCameraMoveHandler;
  onCameraMoveEnd?: OnCameraMoveHandler;
  cameraRestriction?: CameraRestriction | null;
}

/**
 * {@link MapViewBaseProps} の実行時宣言。`vue-for-*` のビューが
 * `props: { ...mapViewBaseProps<XxxViewState>(), ...固有 }` として使う。
 */
export function mapViewBaseProps<
  TState extends MapViewStateInterface<MapDesignTypeInterface<unknown>>,
>() {
  return {
    state: { type: Object as PropType<TState>, required: true as const },
    mapStyle: { type: Object as PropType<MapViewStyle | null>, default: null },
    onStyleDiagnostics: Function as PropType<(diagnostics: readonly string[]) => void>,
    onMapLoaded: Function as PropType<OnMapLoadedHandler<TState>>,
    onMapClick: Function as PropType<OnMapEventHandler>,
    onMapLongClick: Function as PropType<OnMapEventHandler>,
    onCameraMoveStart: Function as PropType<OnCameraMoveHandler>,
    onCameraMove: Function as PropType<OnCameraMoveHandler>,
    onCameraMoveEnd: Function as PropType<OnCameraMoveHandler>,
    cameraRestriction: { type: Object as PropType<CameraRestriction | null>, default: null },
  };
}
