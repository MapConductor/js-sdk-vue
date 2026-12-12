// Vue's runtime-dom reads `document` when it is first imported, so the DOM has
// to be on globalThis before anything imports vue. Tests import this first and
// then load vue and the package with `await import()`.
import { Window } from 'happy-dom';

const window = new Window({ url: 'http://localhost/' });
for (const key of ['window', 'document', 'navigator', 'Node', 'Element', 'HTMLElement', 'SVGElement',
    'Text', 'Comment', 'DocumentFragment', 'MutationObserver', 'ResizeObserver', 'getComputedStyle',
    'requestAnimationFrame', 'cancelAnimationFrame', 'CSSStyleSheet', 'CSSStyleRule', 'Event', 'CustomEvent']) {
    if (key in window) {
        Object.defineProperty(globalThis, key, {
            value: typeof window[key] === 'function' && /^[a-z]/.test(key) ? window[key].bind(window) : window[key],
            configurable: true,
            writable: true,
        });
    }
}
globalThis.window = window;

export const vue = await import('vue');
export const sdk = await import('../dist/index.mjs');
export const internal = await import('../dist/internal.mjs');
export const core = await import('@mapconductor/js-sdk-core');

const { createApp, defineComponent, h, shallowRef } = vue;

/**
 * A stand-in for a `vue-for-*` map view: provides a scope, a map context and a
 * service registry, and draws the info bubbles' content the way a provider
 * view does (by calling `entry.content()` in its render).
 */
export function mountInFakeMap(child, { state = null } = {}) {
    const scope = new sdk.MapViewScope();
    const context = { value: null };
    const FakeMap = defineComponent({
        setup(_props, { slots }) {
            const ctx = sdk.createMapContextValue({ controller: null, isReady: false, isLoaded: false, state });
            context.value = ctx;
            sdk.provideMapContext(ctx);
            sdk.provideMapViewScope(scope);
            sdk.provideMapServiceRegistry(state?.serviceRegistry ?? null);
            const bubbles = shallowRef([]);
            vue.onScopeDispose(scope.bubbleCollector.subscribe((map) => { bubbles.value = [...map.values()]; }));
            return () => [
                h('div', { class: 'bubbles' }, bubbles.value.map((entry) => h('div', { key: entry.id, 'data-id': entry.id }, [entry.content()]))),
                slots.default?.(),
            ];
        },
    });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp({ render: () => h(FakeMap, null, { default: () => child() }) });
    app.config.warnHandler = (msg) => { throw new Error(`[Vue warn] ${msg}`); };
    app.mount(host);
    return { scope, context, host, app, unmount: () => { app.unmount(); host.remove(); } };
}

export const point = (latitude, longitude) => core.createGeoPoint({ latitude, longitude });
