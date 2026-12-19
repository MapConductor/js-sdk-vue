import { defineComponent, h } from 'vue';
import type { SdkComponent, DefaultSlot, DrawInfoBubbleProps } from '../ComponentProps';

import { ensureInfoBubbleStyles, infoBubblePropsRule } from '@mapconductor/js-sdk-core';
/**
 * The bubble itself: one div, its tail drawn by `::before` and `::after`.
 * Same markup and stylesheet as js-sdk-react's `DrawInfoBubble`.
 *
 * No style attribute anywhere, so an app's stylesheet reaches every part of it.
 * The look comes from `--mc-bubble-*` custom properties (see infoBubbleStyles);
 * a prop that is given wins over them, one that is left out leaves them in
 * charge. `class` given to it is added next to `mc-info-bubble`.
 */
export const DrawInfoBubble = defineComponent({
    name: 'DrawInfoBubble',
    props: {
        bubbleColor: String,
        borderColor: String,
        borderWidth: Number,
        contentPadding: Number,
        cornerRadius: Number,
        tailSize: Number,
    },
    setup(props, { slots }) {
        return () => {
            const rule = infoBubblePropsRule({
                bubbleColor: props.bubbleColor,
                borderColor: props.borderColor,
                borderWidth: props.borderWidth,
                contentPadding: props.contentPadding,
                cornerRadius: props.cornerRadius,
                tailSize: props.tailSize,
            });
            // Before the element exists, as React's useInsertionEffect does.
            // Both are idempotent and no-ops without a document (SSR).
            ensureInfoBubbleStyles();
            rule?.install();
            return h('div', { class: ['mc-info-bubble', rule?.className] }, slots.default?.());
        };
    },
}) as unknown as SdkComponent<DrawInfoBubbleProps, DefaultSlot>;
