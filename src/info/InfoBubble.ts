import { defineComponent, h, normalizeClass, shallowRef, Teleport, useId, watch, type PropType, type VNodeChild } from 'vue';
import type { SdkComponent, DefaultSlot, InfoBubbleCustomProps, InfoBubbleProps } from '../ComponentProps';
import { DrawInfoBubble } from './DrawInfoBubble';
import { useMapViewScope } from '../MapViewScope';
import type { InfoBubbleEntry } from './InfoBubbleEntry';
import { rawState } from '../rawState';
import {
    createDefaultIcon,
    type GeoPoint,
    type MarkerIcon,
    type MarkerState,
    type Offset,
    type OverlayCollector,
} from '@mapconductor/js-sdk-core';

/**
 * Registers a marker's bubble and keeps its icon current. Same as
 * js-sdk-react's `followMarker`: re-added only when the icon changes, not on
 * every position change (which is every frame of an animation or a drag).
 */
function followMarker(
    bubbleCollector: OverlayCollector<InfoBubbleEntry>,
    marker: MarkerState,
    buildEntry: (icon: MarkerIcon) => InfoBubbleEntry,
): () => void {
    let icon = marker.icon;
    // A marker with no explicit icon is rendered with the default pin; resolve
    // null to that same default so the bubble is offset by the pin's real size.
    // The bubble stacks as its marker does (stackInfoBubbles), so it carries the marker's zIndex.
    const add = () => bubbleCollector.add({ ...buildEntry(icon ?? createDefaultIcon()), zIndexProvider: () => marker.zIndex });
    add();
    const unsubscribe = marker.asObservable().subscribe(() => {
        if (marker.icon === icon) return;
        icon = marker.icon;
        add();
    });
    return () => {
        unsubscribe();
        bubbleCollector.remove(marker.id);
    };
}

/**
 * The entry's `content` and what this component renders.
 *
 * The provider view draws `content()` -- an empty element -- where the bubble
 * goes, and this component teleports the bubble into it. So the bubble is
 * rendered here, in the app's tree: it follows its slot and props as any child
 * does, and nothing has to tell the provider to redraw.
 *
 * Rendering the slot from the provider's render instead (as js-sdk-react does
 * with a ReactNode) loops in Vue: the provider's re-render re-renders its own
 * slot, which updates this component, which would have to bump the provider.
 */
function useTeleportedContent(render: () => VNodeChild): {
    content: () => VNodeChild;
    renderTeleport: () => VNodeChild;
} {
    const target = shallowRef<Element | null>(null);
    // Stable identity: Vue calls a new function ref with null and the element on every patch.
    const setTarget = (element: unknown) => {
        target.value = element instanceof Element ? element : null;
    };
    return {
        content: () => h('div', { ref: setTarget, class: 'mc-info-bubble-target' }),
        renderTeleport: () => (target.value ? h(Teleport, { to: target.value }, [render()]) : null),
    };
}

/**
 * Draws a styled speech-bubble anchored to either a marker (`:marker`) or an
 * arbitrary geo position (`:position`). Mirrors the overloaded
 * `InfoBubbleCompose.kt#InfoBubble(marker, ...)` / `InfoBubble(position, ...)`.
 *
 * The content is the default slot. `class` is added to the bubble's element,
 * next to `mc-info-bubble` (js-sdk-react's `className`). A style prop left out
 * falls back to its `--mc-bubble-*` custom property.
 *
 * ```vue
 * <InfoBubble :marker="marker" class="my-bubble"><h1>{{ title }}</h1></InfoBubble>
 * ```
 */
export const InfoBubble = defineComponent({
    name: 'InfoBubble',
    inheritAttrs: false,
    props: {
        marker: Object as PropType<MarkerState>,
        position: Object as PropType<GeoPoint>,
        bubbleColor: String,
        borderColor: String,
        /** 枠線の太さ(px)。android の borderWidth / ios の borderWidth と同一契約。 */
        borderWidth: Number,
        contentPadding: Number,
        cornerRadius: Number,
        tailSize: Number,
    },
    setup(props, { slots, attrs }) {
        const { bubbleCollector } = useMapViewScope();
        const generatedId = useId();

        const { content, renderTeleport } = useTeleportedContent(() => h(
            DrawInfoBubble,
            {
                bubbleColor: props.bubbleColor,
                borderColor: props.borderColor,
                borderWidth: props.borderWidth,
                contentPadding: props.contentPadding,
                cornerRadius: props.cornerRadius,
                tailSize: props.tailSize,
                class: normalizeClass(attrs.class),
            },
            { default: () => slots.default?.() },
        ));

        // Only what decides *where* the bubble is re-registers it; the content
        // and the look follow through `content`. A position passed as a fresh
        // object each render is compared by value.
        watch(
            () => {
                const marker = props.marker ? rawState(props.marker) : undefined;
                const position = props.position;
                return [marker, position?.latitude, position?.longitude, position?.altitude] as const;
            },
            ([marker], _old, onCleanup) => {
                if (marker) {
                    onCleanup(followMarker(bubbleCollector, marker, (icon) => ({
                        id: marker.id,
                        markerId: marker.id,
                        positionProvider: () => marker.position,
                        icon,
                        tailOffset: { x: 0.5, y: 1.0 },
                        content,
                    })));
                    return;
                }
                const position = props.position;
                if (!position) return;
                const entry: InfoBubbleEntry = {
                    id: generatedId,
                    markerId: null,
                    positionProvider: () => position,
                    icon: null,
                    tailOffset: { x: 0.5, y: 1.0 },
                    content,
                };
                bubbleCollector.add(entry);
                onCleanup(() => bubbleCollector.remove(entry.id));
            },
            { immediate: true },
        );

        return renderTeleport;
    },
}) as unknown as SdkComponent<InfoBubbleProps, DefaultSlot>;

/**
 * Registers a fully custom bubble content (the default slot), anchored to a
 * marker. Mirrors `InfoBubbleCompose.kt#InfoBubbleCustom`. `class` is put on
 * the element that holds the slot, as `mc-info-bubble-custom <class>`.
 */
export const InfoBubbleCustom = defineComponent({
    name: 'InfoBubbleCustom',
    inheritAttrs: false,
    props: {
        marker: { type: Object as PropType<MarkerState>, required: true },
        tailOffset: { type: Object as PropType<Offset>, required: true },
    },
    setup(props, { slots, attrs }) {
        const { bubbleCollector } = useMapViewScope();
        const { content, renderTeleport } = useTeleportedContent(() => h(
            'div',
            { class: ['mc-info-bubble-custom', normalizeClass(attrs.class)] },
            slots.default?.(),
        ));

        watch(
            () => [rawState(props.marker), props.tailOffset.x, props.tailOffset.y] as const,
            ([marker, tailX, tailY], _old, onCleanup) => {
                onCleanup(followMarker(bubbleCollector, marker, (icon) => ({
                    id: marker.id,
                    markerId: marker.id,
                    positionProvider: () => marker.position,
                    icon,
                    tailOffset: { x: tailX, y: tailY },
                    content,
                })));
            },
            { immediate: true },
        );

        return renderTeleport;
    },
}) as unknown as SdkComponent<InfoBubbleCustomProps, DefaultSlot>;
