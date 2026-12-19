import { computed, onScopeDispose, toValue, watch, type MaybeRefOrGetter } from 'vue';
import {
    AddProgressTracker,
    subscribeOverlaysAdded,
    type AddProgressCallbacks,
    type TileActivity,
} from '@mapconductor/js-sdk-core';

export type { AddProgressCallbacks };

// AddProgressCallbacks / AddProgressTracker は js-sdk-core にある（React・Astro と共通）。
// Vue 固有なのは useAddProgress だけ。

/**
 * Tracks the states one collection hands over. Call the returned function
 * whenever a list is handed to the collector, with the states it added, the
 * ids it removed and how many states the collection now has. With `activity`
 * (see `useOverlayTileActivity`), it also follows the map's tiler for this
 * kind of overlay: busy while it draws tiles.
 *
 * `callbacks` is read on every call, so it can return the component's current
 * props (`() => ({ onAddStart: props.onAddStart, ... })`).
 */
export function useAddProgress(
    callbacks: () => AddProgressCallbacks,
    activity?: MaybeRefOrGetter<TileActivity | null | undefined>,
): (added: readonly { id: string }[], removedIds: readonly string[], size: number) => void {
    const tracker = new AddProgressTracker(callbacks);
    const wanted = computed(() => {
        const { onAddStart, onAddProgress, onAddEnd } = callbacks();
        return onAddStart != null || onAddProgress != null || onAddEnd != null;
    });

    watch(wanted, (isWanted, _old, onCleanup) => {
        if (!isWanted) return;
        onCleanup(subscribeOverlaysAdded(states => tracker.arrived(states)));
    }, { immediate: true });

    watch(
        () => [wanted.value, toValue(activity) ?? null] as const,
        ([isWanted, current], _old, onCleanup) => {
            if (!isWanted || !current) return;
            tracker.drawingChanged(current.active);
            const unsubscribe = current.subscribe(busy => tracker.drawingChanged(busy));
            onCleanup(() => {
                unsubscribe();
                tracker.drawingChanged(false);
            });
        },
        { immediate: true },
    );

    onScopeDispose(() => tracker.dispose());

    return (added, removedIds, size) => {
        if (wanted.value) tracker.track(added, removedIds, size);
    };
}
