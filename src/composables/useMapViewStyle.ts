import { onScopeDispose, onUpdated, toRaw, toValue, watch, type MaybeRefOrGetter } from 'vue';
import {
    MapViewStyleHost,
    type BaseMapViewController,
    type MapDesignTypeInterface,
    type MapViewControllerInterface,
    type MapViewStateInterface,
    type MapViewStyle,
} from '@mapconductor/js-sdk-core';

/** A controller a style can be installed on (structural, as in js-sdk-react). */
function canHostStyle(
    controller: MapViewControllerInterface | BaseMapViewController | null | undefined,
): controller is BaseMapViewController {
    const candidate = controller as Partial<BaseMapViewController> | null | undefined;
    return (
        typeof candidate?.addStyleLoadedListener === 'function' &&
        typeof candidate?.mountRasterLayer === 'function'
    );
}

/**
 * Keeps the map's {@link MapViewStyle} installed, for every provider. Same role
 * as js-sdk-react's `useMapViewStyle`, android-sdk's `MapViewStyleEffect` and
 * ios-sdk's `MapViewStyleHost`.
 *
 * React asks the host on every render, because a style built inline is a new
 * object each time and only the host can tell (by its key) whether it changed.
 * Here the host is asked whenever the controller or the style value changes,
 * and on every update of the view that calls this, which covers a style
 * object mutated in place and handed over again.
 */
export function useMapViewStyle(
    state: MaybeRefOrGetter<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null | undefined>,
    controller: MaybeRefOrGetter<MapViewControllerInterface | BaseMapViewController | null | undefined>,
    style: MaybeRefOrGetter<MapViewStyle | null | undefined>,
    onDiagnostics?: MaybeRefOrGetter<((diagnostics: readonly string[]) => void) | null | undefined>,
): void {
    let host: MapViewStyleHost | null = null;
    let owner: BaseMapViewController | null = null;

    const apply = () => {
        const current = toValue(controller);
        // A controller that was replaced takes its style with it.
        if (canHostStyle(current) && owner !== current) {
            host?.dispose();
            const mapState = toRaw(toValue(state));
            host = mapState ? new MapViewStyleHost(mapState.serviceRegistry, current) : null;
            owner = current;
        }
        const value = toValue(style);
        host?.apply(value ? toRaw(value) : value, (diagnostics) => toValue(onDiagnostics)?.(diagnostics));
    };

    watch(() => [toValue(controller), toValue(style)] as const, apply, { immediate: true, flush: 'post' });
    onUpdated(apply);

    onScopeDispose(() => {
        host?.dispose();
        host = null;
        owner = null;
    });
}
