import { defineComponent, h, onBeforeUnmount, onMounted, ref, type PropType } from 'vue';
import type { SdkComponent, MarkerAnimationLayerProps, ResolveScreenOffset } from '../ComponentProps';
import {
  bounceInterpolation,
  MarkerAnimation,
  ScreenProjectionRequirement,
  type MarkerAnimationOverlayEntry,
} from '@mapconductor/js-sdk-core';
import { useMapServiceRegistry } from '../map/MapServiceRegistryContext';


/**
 * Animates a single marker's icon in screen space, re-projecting every frame.
 * Same as js-sdk-react's `AnimatedMarkerImage` (Android `MarkerAnimationLayer.kt`).
 */
const AnimatedMarkerImage = defineComponent({
  name: 'AnimatedMarkerImage',
  props: {
    entry: { type: Object as PropType<MarkerAnimationOverlayEntry>, required: true },
    resolveScreenOffset: { type: Function as PropType<ResolveScreenOffset>, required: true },
  },
  setup(props) {
    const img = ref<HTMLImageElement | null>(null);
    let cancelled = false;

    // One run per entry: the parent keys this view by id and serial, so a new
    // animation of the marker mounts a new view.
    onMounted(() => {
      const entry = props.entry;
      const startTime = performance.now();
      const duration = Math.max(1, entry.durationMillis);
      const interpolate = entry.animation === MarkerAnimation.Bounce ? bounceInterpolation : (t: number) => t;
      const { anchor, size } = entry.bitmapIcon;

      const tick = async () => {
        if (cancelled) return;
        const elapsed = performance.now() - startTime;
        const progress = Math.min(1, elapsed / duration);
        const t = Math.min(1, Math.max(0, interpolate(progress)));

        const target = await Promise.resolve(props.resolveScreenOffset(entry));
        if (cancelled) return;

        const element = img.value;
        if (element) {
          if (target == null) {
            element.style.opacity = '0';
          } else {
            const endX = target.x - anchor.x * size.width;
            const endY = target.y - anchor.y * size.height;
            const startY = -size.height;
            const y = startY + (endY - startY) * t;
            element.style.opacity = '1';
            element.style.transform = `translate(${endX}px, ${y}px)`;
          }
        }

        if (progress < 1) {
          requestAnimationFrame(() => void tick());
        } else {
          entry.onFinished();
        }
      };
      void tick();
    });
    onBeforeUnmount(() => { cancelled = true; });

    return () => h('img', {
      ref: img,
      src: props.entry.bitmapIcon.url,
      width: props.entry.bitmapIcon.size.width,
      height: props.entry.bitmapIcon.size.height,
      draggable: false,
      alt: '',
      style: { position: 'absolute', left: 0, top: 0, opacity: 0, willChange: 'transform' },
    });
  },
});

/**
 * Which run of its marker's animations [entry] is: js-sdk-core's store gives
 * each start a larger `serial` (a core without it gives none, and the view is
 * keyed by id alone, as before). Same as js-sdk-react.
 */
const runOf = (entry: MarkerAnimationOverlayEntry): number =>
  (entry as MarkerAnimationOverlayEntry & { serial?: number }).serial ?? 0;

/**
 * Screen-space marker-animation overlay: a sibling layer between the native
 * map view and InfoBubbles. Renders nothing while no animation is in flight.
 * Same as js-sdk-react's `MarkerAnimationLayer`.
 */
export const MarkerAnimationLayer = defineComponent({
  name: 'MarkerAnimationLayer',
  props: {
    entries: { type: Array as PropType<MarkerAnimationOverlayEntry[]>, required: true },
    resolveScreenOffset: { type: Function as PropType<ResolveScreenOffset>, required: true },
  },
  setup(props) {
    const registry = useMapServiceRegistry();
    return () => {
      if (props.entries.length === 0) return null;
      // 同期投影を持たないと**宣言している**プロバイダではアニメーションを出せない。
      if (!ScreenProjectionRequirement.check(registry, 'this provider', 'marker animation overlay')) return null;
      return h(
        'div',
        { style: { position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' } },
        props.entries.map((entry) =>
          h(AnimatedMarkerImage, {
            key: `${entry.id}:${runOf(entry)}`,
            entry,
            resolveScreenOffset: props.resolveScreenOffset,
          }),
        ),
      );
    };
  },
}) as unknown as SdkComponent<MarkerAnimationLayerProps>;
