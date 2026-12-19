import type { VNodeChild } from 'vue';
import type { InfoBubbleEntry as CoreInfoBubbleEntry } from '@mapconductor/js-sdk-core';

/** js-sdk-core's `InfoBubbleEntry` with the bubble as a function that returns its target. */
export interface InfoBubbleEntry extends CoreInfoBubbleEntry {
    readonly markerId?: string | null;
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
