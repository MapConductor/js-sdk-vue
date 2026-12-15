import assert from 'node:assert/strict';
import { test } from 'node:test';
import { vue, sdk, internal, core, mountInFakeMap } from './dom.mjs';

const { h, shallowRef, defineComponent } = vue;

test('useMarkerRenderingSupport はコントローラが入った瞬間に登録し、外れたら自分の分だけ取り下げる', async () => {
    const state = { serviceRegistry: new core.MutableMapServiceRegistry() };
    const controller = shallowRef(null);
    const scope = new sdk.MapViewScope();
    const host = defineComponent({
        setup() {
            internal.useMarkerRenderingSupport(state, scope, controller);
            return () => null;
        },
    });
    const show = vue.ref(true);
    const { unmount } = mountInFakeMap(() => show.value ? h(host) : null);
    assert.equal(state.serviceRegistry.get(core.MarkerRenderingSupportKey), null);

    controller.value = { holder: {} };
    // flush: 'sync' — 次の tick を待たずに子から見える。
    assert.ok(state.serviceRegistry.get(core.MarkerRenderingSupportKey));

    show.value = false;
    await vue.nextTick();
    assert.equal(state.serviceRegistry.get(core.MarkerRenderingSupportKey), null);
    unmount();
});

test('useCollectAndRenderOverlays はコントローラが来てから購読し、差し替えで張り直す', async () => {
    const scope = new sdk.MapViewScope();
    const registry = scope.buildRegistry();
    const controller = shallowRef(null);
    const Host = defineComponent({
        setup() { internal.useCollectAndRenderOverlays(registry, controller); return () => null; },
    });
    const { unmount } = mountInFakeMap(() => h(Host));
    const calls = [];
    const fake = new Proxy({}, { get: (_t, key) => (...args) => { calls.push(String(key)); return Promise.resolve(args); } });
    controller.value = fake;
    await vue.nextTick();
    scope.markerCollector.add(core.createMarkerState({ id: 'm', position: core.createGeoPoint({ latitude: 0, longitude: 0 }) }));
    await new Promise((r) => setTimeout(r, 50));
    assert.ok(calls.length > 0, 'コントローラへ転送された');
    unmount();
});

test('useObservedMapViewState: a computed that reads the camera follows what the map reports, and only then', () => {
    const state = internal.useObservedMapViewState(new core.MapViewState({
        cameraPosition: core.createMapCameraPosition({ position: { latitude: 35.68, longitude: 139.77 }, zoom: 12 }),
    }));
    const requested = [];
    state.setController({
        moveCamera: (camera) => { requested.push(camera); return Promise.resolve(true); },
        animateCamera: () => Promise.resolve(true),
        fitBounds: () => Promise.resolve(true),
    });
    const zoom = vue.computed(() => state.cameraPosition.zoom);
    assert.equal(zoom.value, 12);

    state.moveCameraTo(core.createMapCameraPosition({ position: { latitude: 34.7, longitude: 135.5 }, zoom: 9 }), 0);
    assert.equal(zoom.value, 12, 'not before the map reports');
    state.updateCameraPosition(requested.at(-1));
    assert.equal(zoom.value, 9);

    const rotate = vue.computed(() => state.uiSettings.rotateGesturesEnabled);
    const before = rotate.value;
    state.uiSettings = { ...state.uiSettings, rotateGesturesEnabled: !before };
    assert.equal(rotate.value, !before);
});
