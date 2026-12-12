import { toValue, watch, type MaybeRefOrGetter } from 'vue';
import type {
  CircleTilingOptions,
  MapViewControllerInterface,
  PolylineTilingOptions,
} from '@mapconductor/js-sdk-core';

/**
 * Keeps a provider's polyline tiling in step with its `polylineTilingOptions`
 * prop. The map reads the prop when it is created; a later value applies from
 * the next time the polylines are handed to the map.
 */
export function usePolylineTilingOptions(
  controller: MaybeRefOrGetter<MapViewControllerInterface | null>,
  options: MaybeRefOrGetter<PolylineTilingOptions | undefined>,
): void {
  watch(() => [toValue(controller), toValue(options)] as const, ([current, value]) => {
    if (!current || !value) return;
    current.setPolylineTilingOptions?.(value);
  }, { immediate: true });
}

/** The circle counterpart of {@link usePolylineTilingOptions}. */
export function useCircleTilingOptions(
  controller: MaybeRefOrGetter<MapViewControllerInterface | null>,
  options: MaybeRefOrGetter<CircleTilingOptions | undefined>,
): void {
  watch(() => [toValue(controller), toValue(options)] as const, ([current, value]) => {
    if (!current || !value) return;
    current.setCircleTilingOptions?.(value);
  }, { immediate: true });
}
