import { toRaw, toValue, watch, type MaybeRefOrGetter } from 'vue';
import { mapViewStateInternal } from '@mapconductor/js-sdk-core';
import type {
  MapUISettings,
  MapViewControllerInterface,
  MapViewStateInterface,
  MapDesignTypeInterface,
} from '@mapconductor/js-sdk-core';

/**
 * Keeps a provider's map engine in sync with `state.uiSettings`: applied once
 * the controller is ready, and again on every later assignment. Same as
 * js-sdk-react's `useMapUISettings`.
 */
export function useMapUISettings(
  state: MaybeRefOrGetter<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null | undefined>,
  controller: MaybeRefOrGetter<MapViewControllerInterface | null>,
): void {
  watch(() => [toValue(state), toValue(controller)] as const, ([current, ctrl], _old, onCleanup) => {
    if (!current || !ctrl?.applyUISettings) return;
    const raw = toRaw(current);
    const apply = (settings: MapUISettings) => ctrl.applyUISettings?.(settings);
    apply(raw.uiSettings);
    mapViewStateInternal(raw).setUISettingsChangeListener(apply);
    onCleanup(() => mapViewStateInternal(raw).setUISettingsChangeListener(null));
  }, { immediate: true });
}
