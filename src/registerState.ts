import { watch } from 'vue';
import type { OverlayCollector } from '@mapconductor/js-sdk-core';
import { rawState } from './rawState';

/**
 * The body of every single-overlay component (`<Marker :state>`, ...): adds the
 * state when it is given or replaced, and removes its id when the id changes or
 * the component goes. Mirrors the two effects of js-sdk-react's `XxxWithState`.
 */
export function registerState<S extends { id: string }>(
    collector: OverlayCollector<S>,
    state: () => S,
    beforeAdd?: (state: S) => void,
): void {
    watch(state, (current) => {
        const raw = rawState(current);
        beforeAdd?.(raw);
        collector.add(raw);
    }, { immediate: true });

    watch(() => state().id, (id, _old, onCleanup) => {
        onCleanup(() => collector.remove(id));
    }, { immediate: true });
}
