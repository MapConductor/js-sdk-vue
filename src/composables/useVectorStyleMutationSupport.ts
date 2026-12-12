import { toRaw, toValue, watch, type MaybeRefOrGetter } from 'vue';
import {
    applyStyleMutations,
    StyleMutationStore,
    VectorStyleMutationSupportKey,
    type MapDesignTypeInterface,
    type MapViewStateInterface,
    type StylePatchableMap,
} from '@mapconductor/js-sdk-core';

/**
 * A map whose style can be patched, and which says when it has loaded one.
 * Structural: MapLibre GL JS, Mapbox GL JS and the MapTiler SDK all satisfy it.
 */
export interface StylePatchableGlMap extends StylePatchableMap {
    on(event: 'styledata', handler: () => void): void;
    off(event: 'styledata', handler: () => void): void;
    /** MapLibre types this `boolean | void`, so the result is read as truthy. */
    isStyleLoaded(): boolean | void;
}

/**
 * Declares that this map can be told to change a loaded style in place.
 * Same as js-sdk-react's `useVectorStyleMutationSupport`: the whole set goes
 * back on after a style load, and the controller is told the style loaded.
 */
export function useVectorStyleMutationSupport(
    state: MaybeRefOrGetter<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null | undefined>,
    map: MaybeRefOrGetter<StylePatchableGlMap | null | undefined>,
    controller?: MaybeRefOrGetter<Partial<{ notifyStyleLoaded(): void }> | null | undefined>,
): void {
    watch(
        () => [toValue(state), toValue(map), toValue(controller)] as const,
        ([currentState, currentMap, currentController], _old, onCleanup) => {
            if (!currentState || !currentMap) return;
            const mapState = toRaw(currentState);
            const glMap = toRaw(currentMap);

            const store = new StyleMutationStore((mutations) => applyStyleMutations(glMap, mutations));
            mapState.serviceRegistry.put(VectorStyleMutationSupportKey, store);

            // `styledata` fires for more than a finished load; only the
            // not-loaded -> loaded edge re-sends the applied set.
            let loaded = Boolean(glMap.isStyleLoaded());
            const onStyleData = () => {
                const now = Boolean(glMap.isStyleLoaded());
                if (now && !loaded) {
                    store.onStyleLoaded();
                    currentController?.notifyStyleLoaded?.();
                }
                loaded = now;
            };
            glMap.on('styledata', onStyleData);

            onCleanup(() => {
                glMap.off('styledata', onStyleData);
                // `remove`, not `clear`: the registry carries other capabilities.
                mapState.serviceRegistry.remove(VectorStyleMutationSupportKey);
            });
        },
        { immediate: true },
    );
}
