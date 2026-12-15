/**
 * プロバイダパッケージ（`vue-for-*`）と拡張パッケージだけが使う内部配線。
 * **アプリケーションから import しないこと。** js-sdk-react の `./internal` に当たる。
 *
 * 予告なく変わる。semver の対象外。
 */
export { useMapViewScope } from './MapViewScope';
export { useCollectAndRenderOverlays } from './CollectAndRenderOverlays';
export { useAddProgress, AddProgressTracker } from './AddProgress';
export { useOverlayTileActivity } from './OverlayTileActivity';
export { OwnedOverlays } from './OwnedOverlays';
export { usePolygonCollection } from './PolygonCollection';
export { rawState, rawStates } from './rawState';
export { useCameraRestriction } from './composables/useCameraRestriction';
export type { CameraRestrictionProps } from './composables/useCameraRestriction';
export { useMapUISettings } from './composables/useMapUISettings';
export { useObservedMapViewState } from './composables/useObservedMapViewState';
export { usePolylineTilingOptions, useCircleTilingOptions } from './composables/useTilingOptions';
export { useMarkerRenderingSupport } from './composables/useMarkerRenderingSupport';
export { useMapViewStyle } from './composables/useMapViewStyle';
export { useVectorStyleMutationSupport } from './composables/useVectorStyleMutationSupport';
export type { StylePatchableGlMap } from './composables/useVectorStyleMutationSupport';
