import { computed, type ComputedRef } from 'vue';
import type { OverlayKind, TileActivity } from '@mapconductor/js-sdk-core';
import { mapContextInternal, useMapContext } from './MapContext';

/**
 * Whether the map's tiler of `kind` is busy -- taking a list or drawing tiles --
 * for a collection's onAddStart / onAddEnd ({@link useAddProgress}). Null
 * outside a map, before its controller exists, or for a kind without tiles.
 * Follows the controller as the map view sets it.
 *
 * @internal
 */
export function useOverlayTileActivity(kind: OverlayKind): ComputedRef<TileActivity | null> {
    const context = useMapContext();
    return computed(() => {
        const controller = context ? mapContextInternal(context).controller : null;
        return (controller as { overlayTileActivity?(kind: OverlayKind): TileActivity | null } | null)
            ?.overlayTileActivity?.(kind) ?? null;
    });
}
