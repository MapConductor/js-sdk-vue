import { defineComponent, h, onBeforeUnmount, onMounted, ref, shallowRef, type PropType, type StyleValue } from 'vue';
import type { SdkComponent, DefaultSlot, InfoBubbleOverlayProps } from '../ComponentProps';
import { ScreenProjectionRequirement, type Offset } from '@mapconductor/js-sdk-core';
import { useMapServiceRegistry } from '../map/MapServiceRegistryContext';

/**
 * 吹き出しの実体を画面座標へ配置する。**プロバイダのビュー専用**。
 * js-sdk-react の `InfoBubbleOverlay` と同じ計算。中身は default slot。
 *
 * @internal ドライバー実装点。公開 API サーフェスには含めない。
 */
export const InfoBubbleOverlay = defineComponent({
    name: 'InfoBubbleOverlay',
    props: {
        /** Screen pixel offset of the anchor point (marker position projected to screen). */
        positionOffset: { type: Object as PropType<Offset>, required: true },
        /** Pixel size of the associated icon. */
        iconSize: { type: Object as PropType<{ width: number; height: number }>, required: true },
        /** Normalised anchor point within the icon that aligns to the map position (0–1). */
        iconOffset: { type: Object as PropType<Offset>, required: true },
        /** Normalised point within the icon that the info bubble connects to (0–1). */
        infoAnchorOffset: { type: Object as PropType<Offset>, required: true },
        /** Normalised connection point within the bubble content (0–1). */
        tailOffset: { type: Object as PropType<Offset>, required: true },
        bubbleStyle: { type: [Object, String, Array] as PropType<StyleValue>, default: undefined },
    },
    setup(props, { slots }) {
        const registry = useMapServiceRegistry();
        const el = ref<HTMLDivElement | null>(null);
        const size = shallowRef({ width: 0, height: 0 });
        let observer: ResizeObserver | null = null;

        onMounted(() => {
            if (!el.value || typeof ResizeObserver === 'undefined') return;
            observer = new ResizeObserver((entries) => {
                const { width, height } = entries[0].contentRect;
                size.value = { width, height };
            });
            observer.observe(el.value);
        });
        onBeforeUnmount(() => observer?.disconnect());

        return () => {
            // 同期投影を持たないと**宣言している**プロバイダでは吹き出しを出せない。
            // 宣言を見て 1 回だけ報告する。ScreenProjectionRequirement を参照。
            if (!ScreenProjectionRequirement.check(registry, 'this provider', 'InfoBubble')) return null;

            const { positionOffset, iconSize, iconOffset, infoAnchorOffset, tailOffset } = props;
            const { width, height } = size.value;
            const x = positionOffset.x
                + (-tailOffset.x * width)
                + ((0.5 - iconOffset.x) * iconSize.width)
                + ((infoAnchorOffset.x - 0.5) * iconSize.width);
            const y = positionOffset.y
                + (-tailOffset.y * height)
                + ((0.5 - iconOffset.y) * iconSize.height)
                + ((infoAnchorOffset.y - 0.5) * iconSize.height);

            // 大きさを測るまでは出さない（測る前は左上がマーカーに付いた位置に一度描かれる）。
            const measured = width > 0 || height > 0;

            return h('div', {
                ref: el,
                style: [
                    { position: 'absolute', left: `${x}px`, top: `${y}px` },
                    props.bubbleStyle,
                    measured ? null : { visibility: 'hidden' },
                ],
            }, slots.default?.());
        };
    },
}) as unknown as SdkComponent<InfoBubbleOverlayProps, DefaultSlot>;
