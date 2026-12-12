import assert from 'node:assert/strict';
import { test } from 'node:test';
import { vue, sdk, core, mountInFakeMap, point } from './dom.mjs';

const { h, nextTick, ref, shallowRef, reactive } = vue;

// OverlayCollector.add() notifies subscribers after a debounce timer.
const settle = async () => { await new Promise((r) => setTimeout(r, 50)); await nextTick(); };

test('<Marker :position> は state を 1 つ作り、prop の変化をその場で反映し、外れたら消える', async () => {
    const position = shallowRef(point(35, 139));
    const show = ref(true);
    const { scope, unmount } = mountInFakeMap(() => show.value ? h(sdk.Marker, { id: 'm1', position: position.value }) : null);

    const first = scope.markerCollector.values();
    assert.equal(first.length, 1);
    assert.equal(first[0].id, 'm1');
    // Boolean prop を省略しても Vue の false 変換に負けず既定 true のまま。
    assert.equal(first[0].clickable, true);
    assert.equal(first[0].draggable, false);

    position.value = point(36, 140);
    await nextTick();
    const second = scope.markerCollector.values();
    assert.equal(second.length, 1);
    assert.equal(second[0], first[0], '同じ state オブジェクトのまま');
    assert.equal(second[0].position.latitude, 36);

    show.value = false;
    await nextTick();
    assert.equal(scope.markerCollector.values().length, 0);
    unmount();
});

test('<Marker :state> は ref() で深い Proxy に包まれていても生の state をコレクタに渡す', async () => {
    const raw = core.createMarkerState({ id: 's1', position: point(1, 2) });
    const wrapped = ref(raw); // アプリがやりがちな誤り
    const { scope, unmount } = mountInFakeMap(() => h(sdk.Marker, { state: wrapped.value }));
    assert.equal(scope.markerCollector.values()[0], raw);
    unmount();
});

test('<Markers> は reactive 配列の push を拾い、2 つが同居しても互いの id に触れない', async () => {
    const a = reactive([core.createMarkerState({ id: 'a1', position: point(0, 0) })]);
    const b = shallowRef([core.createMarkerState({ id: 'b1', position: point(0, 0) })]);
    const showA = ref(true);
    const { scope, unmount } = mountInFakeMap(() => [
        showA.value ? h(sdk.Markers, { states: a }) : null,
        h(sdk.Markers, { states: b.value }),
        h(sdk.Marker, { id: 'single', position: point(5, 5) }),
    ]);
    const ids = () => scope.markerCollector.values().map((s) => s.id).sort();
    assert.deepEqual(ids(), ['a1', 'b1', 'single']);

    a.push(core.createMarkerState({ id: 'a2', position: point(0, 0) }));
    await nextTick();
    assert.deepEqual(ids(), ['a1', 'a2', 'b1', 'single']);
    // reactive 配列から取り出しても、コレクタが持つのは生のオブジェクト。
    assert.equal(scope.markerCollector.values().find((s) => s.id === 'a2'), vue.toRaw(a[1]));

    showA.value = false;
    await nextTick();
    assert.deepEqual(ids(), ['b1', 'single']);
    unmount();
});

test('<Markers> は同じ id の新しい state を最初の state へその場で移す', async () => {
    const list = shallowRef([core.createMarkerState({ id: 'x', position: point(0, 0) })]);
    const { scope, unmount } = mountInFakeMap(() => h(sdk.Markers, { states: list.value }));
    const original = scope.markerCollector.values()[0];
    list.value = [core.createMarkerState({ id: 'x', position: point(9, 9) })];
    await nextTick();
    assert.equal(scope.markerCollector.values()[0], original);
    assert.equal(original.position.latitude, 9);
    unmount();
});

test('<Markers> の onAddStart は @add-start として受け取れる', async () => {
    const totals = [];
    const list = shallowRef([core.createMarkerState({ id: 'p', position: point(0, 0) })]);
    const { unmount } = mountInFakeMap(() => h(sdk.Markers, { states: list.value, onAddStart: (n) => totals.push(n) }));
    assert.deepEqual(totals, [1]);
    unmount();
});

test('<Circle> / <Polygon :bounds> / <Rectangle> / <Polyline :points> / <GroundImage> / <RasterLayer> が登録される', async () => {
    const bounds = core.createGeoRectBounds
        ? core.createGeoRectBounds({ southWest: point(0, 0), northEast: point(1, 1) })
        : new core.GeoRectBounds({ southWest: point(0, 0), northEast: point(1, 1) });
    const { scope, unmount } = mountInFakeMap(() => [
        h(sdk.Circle, { id: 'c', center: point(0, 0), radiusMeters: 100 }),
        h(sdk.Polygon, { id: 'pg', bounds }),
        h(sdk.Rectangle, { id: 'r', bounds }),
        h(sdk.Polyline, { id: 'pl', points: [point(0, 0), point(1, 1)] }),
        h(sdk.GroundImage, { id: 'g', bounds, imageUrl: 'https://example.invalid/a.png' }),
        h(sdk.RasterLayer, { id: 'rl', source: core.RasterLayerSource.UrlTemplate({ template: 'https://example.invalid/{z}/{x}/{y}.png' }) }),
    ]);
    const circle = scope.circleCollector.values()[0];
    assert.equal(circle.id, 'c');
    assert.equal(circle.geodesic, true);
    assert.equal(circle.clickable, true);
    assert.deepEqual(scope.polygonCollector.values().map((p) => p.id).sort().length, 2);
    assert.equal(scope.polygonCollector.values().find((p) => p.id === 'pg').points.length, 5);
    assert.equal(scope.polylineCollector.values()[0].id, 'pl');
    assert.equal(scope.groundImageCollector.values()[0].id, 'g');
    assert.equal(scope.rasterLayerCollector.values()[0].visible, true);
    unmount();
});

test('<InfoBubble> の中身は登録し直さずに slot の変化と prop の変化へ追随する', async () => {
    const marker = core.createMarkerState({ id: 'mk', position: point(0, 0) });
    const text = ref('hello');
    const color = ref(undefined);
    let adds = 0;
    const { scope, host, unmount } = mountInFakeMap(() =>
        h(sdk.InfoBubble, { marker, bubbleColor: color.value, class: 'my-bubble' }, { default: () => h('span', text.value) }),
    );
    const realAdd = scope.bubbleCollector.add.bind(scope.bubbleCollector);
    scope.bubbleCollector.add = (e) => { adds++; return realAdd(e); };
    await settle();

    const bubble = () => host.querySelector('.bubbles .mc-info-bubble');
    assert.ok(bubble(), 'プロバイダの render から吹き出しが描かれる');
    assert.ok(bubble().classList.contains('my-bubble'), 'class が吹き出しの要素に付く');
    assert.equal(bubble().textContent, 'hello');

    text.value = 'world';
    await settle();
    assert.equal(bubble().textContent, 'world');

    color.value = '#ff0000';
    await settle();
    assert.ok([...bubble().classList].some((c) => c.startsWith('mc-info-bubble--')), 'prop がクラスとして載る');
    assert.equal(adds, 0, 'エントリは登録し直していない');

    marker.icon = new core.DefaultMarkerIcon({ scale: 2 });
    await settle();
    assert.equal(adds, 1, 'アイコンが変わったときだけ登録し直す');
    unmount();
    assert.equal(scope.bubbleCollector.values().length, 0);
});

test('useMapLoaded はコンテキストの isLoaded に追随する', async () => {
    let loaded;
    const Probe = vue.defineComponent({ setup() { loaded = sdk.useMapLoaded(); return () => null; } });
    const { context, unmount } = mountInFakeMap(() => h(Probe));
    assert.equal(loaded.value, false);
    context.value.isLoaded = true;
    assert.equal(loaded.value, true);
    unmount();
});
