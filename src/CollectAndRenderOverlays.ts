import { toValue, watch, type MaybeRefOrGetter } from 'vue';
import type { MapViewControllerInterface, MapOverlayRegistry } from '@mapconductor/js-sdk-core';

/**
 * Subscribes every overlay registered in `registry` to the given `controller`.
 * Whenever an overlay's collector emits a new state map, the overlay's
 * `render()` is called, which forwards the data to the controller via the
 * appropriate `*Capable` interface (e.g. `MarkerCapable`).
 *
 * Mirrors `CollectAndRenderOverlays()` in the Android SDK's `OverlayProvider.kt`
 * and `useCollectAndRenderOverlays` in js-sdk-react.
 */
export function useCollectAndRenderOverlays(
    registry: MaybeRefOrGetter<MapOverlayRegistry>,
    controller: MaybeRefOrGetter<MapViewControllerInterface | null>,
): void {
    watch(
        () => [toValue(registry), toValue(controller)] as const,
        ([currentRegistry, currentController], _old, onCleanup) => {
            if (!currentController) return;
            const unsubscribers = currentRegistry.getAll().map((overlay) =>
                overlay.subscribe((data) => {
                    overlay.render(data, currentController).catch((err: unknown) => {
                        console.error('[MapConductor] overlay render error', err);
                    });
                }),
            );
            onCleanup(() => unsubscribers.forEach((unsub) => unsub()));
        },
        { immediate: true },
    );
}
