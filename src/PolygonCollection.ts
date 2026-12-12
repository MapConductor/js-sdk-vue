import { onScopeDispose, watch } from 'vue';
import { unionHolesInPlace, type OverlayCollector, type PolygonState } from '@mapconductor/js-sdk-core';
import { useAddProgress, type AddProgressCallbacks } from './AddProgress';
import { useOverlayTileActivity } from './OverlayTileActivity';
import { rawStates } from './rawState';

/**
 * The body of `<Polygons>`, shared with `<Rectangles>`, whose states are drawn
 * by the polygons they hold (`polygonOf`). Mirrors android-sdk's internal
 * `PolygonCollection` and js-sdk-react's `usePolygonCollection`.
 */
export function usePolygonCollection<S extends object>(
    polygonCollector: OverlayCollector<PolygonState>,
    states: () => Iterable<S>,
    polygonOf: (state: S) => PolygonState,
    callbacks: () => AddProgressCallbacks,
): void {
    const trackAdd = useAddProgress(callbacks, useOverlayTileActivity('polygon'));
    const stable = new Map<string, PolygonState>();

    watch(states, (current) => {
        polygonCollector.batchChanges(() => {
            const nextIds = new Set<string>();
            const added: PolygonState[] = [];
            for (const source of rawStates(current)) {
                const state = polygonOf(source);
                nextIds.add(state.id);
                const stableState = stable.get(state.id);
                if (!stableState) {
                    if (state.holes.length > 1) unionHolesInPlace(state);
                    stable.set(state.id, state);
                    added.push(state);
                } else if (stableState !== state) {
                    syncPolygonState(stableState, state);
                }
            }

            const removedIds: string[] = [];
            for (const id of stable.keys()) {
                if (!nextIds.has(id)) removedIds.push(id);
            }
            for (const id of removedIds) stable.delete(id);

            if (added.length > 0 || removedIds.length > 0) {
                polygonCollector.applyDiff(added, removedIds);
            }
            trackAdd(added, removedIds, stable.size);
        });
    }, { immediate: true, deep: 1 });

    onScopeDispose(() => {
        // Remove only our own polygons, never the whole collection.
        polygonCollector.applyDiff([], [...stable.keys()]);
        stable.clear();
    });
}

function syncPolygonState(target: PolygonState, source: PolygonState): void {
    if (target.points !== source.points) target.points = source.points;
    // Holes replaced later are unioned by the renderer's resolveHoles(), as with
    // vertex drags; unioning here would make them differ from source every time.
    if (target.holes !== source.holes) target.holes = source.holes;
    if (target.strokeColor !== source.strokeColor) target.strokeColor = source.strokeColor;
    if (target.strokeWidth !== source.strokeWidth) target.strokeWidth = source.strokeWidth;
    if (target.fillColor !== source.fillColor) target.fillColor = source.fillColor;
    if (target.geodesic !== source.geodesic) target.geodesic = source.geodesic;
    if (target.clickable !== source.clickable) target.clickable = source.clickable;
    if (target.zIndex !== source.zIndex) target.zIndex = source.zIndex;
    if (target.extra !== source.extra) target.extra = source.extra;
    if (target.onClick !== source.onClick) target.onClick = source.onClick;
    if (target.onAdded !== source.onAdded) target.onAdded = source.onAdded;
}
