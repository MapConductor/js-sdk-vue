import { getCurrentScope, onScopeDispose, shallowRef } from 'vue';
import { mapViewStateInternal } from '@mapconductor/js-sdk-core';
import type { MapDesignTypeInterface, MapViewStateInterface } from '@mapconductor/js-sdk-core';

/** What a template may read off the state and expect to follow. */
const OBSERVED = ['cameraPosition', 'mapDesignType', 'uiSettings'] as const;

/**
 * Makes `state.cameraPosition`, `state.mapDesignType` and `state.uiSettings`
 * reactive reads: a template or `computed` that reads one re-renders whenever
 * the map reports a new camera, or the design or gesture settings change --
 * and only those that read them, as android's snapshot state does.
 *
 * The state stays a plain object (a deep proxy would wrap the map controller
 * it holds). Each of the three accessors is redefined on the instance to read
 * a revision ref first; the state's `subscribe()` bumps it. Every provider's
 * state composable (`useMapLibreViewState`, …) calls this.
 *
 * js-sdk-react's `useObservedMapViewState` is the React counterpart.
 */
export function useObservedMapViewState<S extends MapViewStateInterface<MapDesignTypeInterface<unknown>>>(
  state: S,
): S {
  const internal = mapViewStateInternal(state);
  const revision = shallowRef(internal.getRevision());
  const stop = internal.subscribe(() => {
    revision.value = internal.getRevision();
  });
  for (const key of OBSERVED) {
    const descriptor = accessorOf(state, key);
    if (!descriptor?.get) continue;
    const get = descriptor.get;
    const set = descriptor.set;
    Object.defineProperty(state, key, {
      configurable: true,
      enumerable: descriptor.enumerable ?? false,
      get(this: S) {
        void revision.value;
        return get.call(this);
      },
      set: set
        ? function (this: S, value: unknown) {
            set.call(this, value);
          }
        : undefined,
    });
  }
  if (getCurrentScope()) onScopeDispose(stop);
  return state;
}

/** The getter/setter pair `key` resolves to on `object`'s prototype chain. */
function accessorOf(object: object, key: string): PropertyDescriptor | undefined {
  for (let proto: object | null = object; proto; proto = Object.getPrototypeOf(proto)) {
    const descriptor = Object.getOwnPropertyDescriptor(proto, key);
    if (descriptor) return descriptor.get ? descriptor : undefined;
  }
  return undefined;
}
