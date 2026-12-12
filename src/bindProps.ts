import { watch } from 'vue';

/**
 * Assigns each prop to `state` when it changes: the Vue form of the
 * `useEffect(() => { state.x = props.x }, [state, props.x])` lines in
 * js-sdk-react's `XxxFromProps` components. The first value is not assigned,
 * since the state was created from it.
 */
export function bindProps<P extends object>(
    props: P,
    assignments: { [K in keyof P]?: (value: P[K]) => void },
): void {
    for (const key of Object.keys(assignments) as (keyof P)[]) {
        const assign = assignments[key]!;
        watch(() => props[key], (value) => assign(value as P[typeof key]));
    }
}
