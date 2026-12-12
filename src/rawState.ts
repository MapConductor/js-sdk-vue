import { toRaw } from 'vue';

/**
 * The plain state object behind whatever the app handed over.
 *
 * A state put in `ref()` or `reactive()` comes back wrapped in a deep proxy.
 * Collectors key states by identity and the providers call into them on every
 * frame, so they get the object itself. Apps should keep states in
 * `shallowRef` / `markRaw`; this is the safety net for when they do not.
 */
export function rawState<S extends object>(state: S): S {
    return toRaw(state);
}

/** {@link rawState} for each state of a list (an array, reactive or not, or any iterable). */
export function* rawStates<S extends object>(states: Iterable<S>): Iterable<S> {
    for (const state of toRaw(states)) yield toRaw(state);
}
