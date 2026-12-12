import type { VNodeChild } from 'vue';
import type { GeoPoint, MarkerIcon, Offset } from '@mapconductor/js-sdk-core';

export interface InfoBubbleEntry {
    readonly id: string;
    readonly positionProvider: () => GeoPoint;
    readonly markerId?: string | null;
    readonly icon: MarkerIcon | null;
    readonly tailOffset: Offset;
    /**
     * The element the bubble goes into. The provider view puts what this
     * returns where the bubble belongs (inside `InfoBubbleOverlay`), and
     * `<InfoBubble>` teleports the bubble into it, so the bubble itself stays
     * in the app's component tree.
     *
     * js-sdk-react keeps the bubble itself here as a `ReactNode`; a Vue VNode
     * cannot be mounted twice, and rendering the app's slot from the provider
     * loops (see InfoBubble.ts), hence a function that returns the target.
     */
    readonly content: () => VNodeChild;
}
