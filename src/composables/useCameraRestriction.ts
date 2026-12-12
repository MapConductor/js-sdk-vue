import { toValue, watch, type MaybeRefOrGetter } from 'vue';
import {
  resolveCameraRestriction,
  type CameraRestriction,
  type GeoRectBounds,
  type MapViewControllerInterface,
} from '@mapconductor/js-sdk-core';

export interface CameraRestrictionProps {
  cameraRestriction?: CameraRestriction | null;
  /** 旧来の個別 prop。`cameraRestriction` が指定されていればそちらが優先される。 */
  restrictBounds?: GeoRectBounds | null;
  minZoom?: number | null;
  maxZoom?: number | null;
}

/**
 * カメラの可動範囲制限をコントローラへ適用し、prop の変化に追随させる。
 * js-sdk-react の `useCameraRestriction` と同じ。`setCameraRestriction` は optional
 * なので、未対応プロバイダでは何も起きない。
 */
export function useCameraRestriction(
  controller: MaybeRefOrGetter<MapViewControllerInterface | null>,
  props: () => CameraRestrictionProps,
): void {
  watch(
    () => {
      const { cameraRestriction, restrictBounds, minZoom, maxZoom } = props();
      return [toValue(controller), cameraRestriction, restrictBounds, minZoom, maxZoom] as const;
    },
    ([current, cameraRestriction, restrictBounds, minZoom, maxZoom]) => {
      if (!current?.setCameraRestriction) return;
      current.setCameraRestriction(
        resolveCameraRestriction({ cameraRestriction, restrictBounds, minZoom, maxZoom }),
      );
    },
    { immediate: true },
  );
}
