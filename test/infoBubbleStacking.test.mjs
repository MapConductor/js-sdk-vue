import assert from 'node:assert/strict';
import { test } from 'node:test';
import { internal, core } from './dom.mjs';

// 吹き出しはマーカーと同じ順に重なる（vue-for-* のビューはこの順に描く）。
const bubble = (id, latitude, longitude, zIndex = null) => ({
    id,
    positionProvider: () => core.createGeoPoint({ latitude, longitude }),
    zIndexProvider: () => zIndex,
    icon: null,
    tailOffset: { x: 0.5, y: 1 },
    content: () => null,
});
const ids = (list) => list.map((b) => b.id);

test('手前のマーカーの吹き出しが最後（手前）に描かれる。追加順は関係ない', () => {
    const tower = bubble('coit-tower', 37.8024, -122.4058);
    const pier = bubble('pier-39', 37.8087, -122.4098);
    assert.deepEqual(ids(internal.stackInfoBubbles([tower, pier], null)), ['pier-39', 'coit-tower']);
});

test('カメラの向きで順が回る、zIndex が先', () => {
    const camera = (bearing) => core.createMapCameraPosition({ position: core.createGeoPoint({ latitude: 35.5, longitude: 139 }), zoom: 10, bearing });
    const north = bubble('north', 36, 139);
    const south = bubble('south', 35, 139);
    assert.deepEqual(ids(internal.stackInfoBubbles([south, north], camera(180))), ['south', 'north']);
    assert.deepEqual(ids(internal.stackInfoBubbles([bubble('top', 36, 139, 1), south], camera(0))), ['south', 'top']);
});
