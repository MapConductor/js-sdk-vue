import { computed, toRaw, toValue, watch, type MaybeRefOrGetter } from 'vue';
import {
    createCollectorMarkerRenderingSupport,
    MarkerRenderingSupportKey,
    type MapDesignTypeInterface,
    type MapViewControllerInterface,
    type MapViewStateInterface,
} from '@mapconductor/js-sdk-core';
import type { MapViewScope } from '../MapViewScope';

/**
 * このマップの `MarkerRenderingSupport` をサービスレジストリへ登録する。
 * js-sdk-react の `useMarkerRenderingSupport` と同じ役目。
 *
 * React 版は「描画中に登録する」ことで、コントローラが届いたその描画のうちに子が
 * `get()` で読めるようにしている。Vue では `flush: 'sync'` の watch で同じことをする:
 * ビューがコントローラを書き込んだ瞬間に登録が済み、その後に走る子の再描画から見える。
 *
 * コントローラが差し替わると登録し直し、アンマウントで取り下げる。`clear()` ではなく
 * 自分の登録だけを外すのは、同じレジストリに載る他の capability を巻き添えにしないため。
 */
export function useMarkerRenderingSupport(
    state: MaybeRefOrGetter<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null | undefined>,
    scope: MapViewScope,
    controller: MaybeRefOrGetter<MapViewControllerInterface | null>,
): void {
    const support = computed(() => {
        const current = toValue(controller);
        return current
            ? createCollectorMarkerRenderingSupport({ collector: scope.markerCollector, holder: current.holder })
            : null;
    });

    watch(
        () => [toRaw(toValue(state))?.serviceRegistry ?? null, support.value] as const,
        ([registry, value], _old, onCleanup) => {
            if (!registry || !value) return;
            registry.put(MarkerRenderingSupportKey, value);
            onCleanup(() => {
                // 次のコントローラの分がもう入っていれば、それは消さない。
                if (registry.get(MarkerRenderingSupportKey) === value) {
                    registry.remove(MarkerRenderingSupportKey);
                }
            });
        },
        { immediate: true, flush: 'sync' },
    );
}
