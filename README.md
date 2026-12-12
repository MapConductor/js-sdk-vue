# @mapconductor/js-sdk-vue

Shared Vue 3 components for the MapConductor SDK: markers, shapes, info
bubbles and overlay layers that render inside any provider map view
(`vue-for-*`). The Vue counterpart of `@mapconductor/js-sdk-react`, with the
same component names and props. Web only.

> Status: the provider packages (`vue-for-*`) do not exist yet. See
> `../VUE_PORT.md` for the plan.

## Usage

```vue
<script setup lang="ts">
import { shallowRef } from 'vue';
import { createGeoPoint, createMarkerState } from '@mapconductor/js-sdk-core';
import { Circle, InfoBubble, Marker, Markers } from '@mapconductor/js-sdk-vue';

const tokyo = createGeoPoint({ latitude: 35.68, longitude: 139.76 });
// State objects go in shallowRef / markRaw, never ref() / reactive().
const selected = shallowRef(createMarkerState({ position: tokyo }));
const many = shallowRef([/* MarkerState[] */]);
</script>

<template>
  <!-- inside a vue-for-* map view -->
  <Marker :position="tokyo" @click="(m) => console.log(m.id)" />
  <Markers :states="many" @add-end="(n) => console.log(n, 'markers on the map')" />
  <Circle :center="tokyo" :radius-meters="500" fill-color="rgba(0,0,255,0.2)" />
  <InfoBubble :marker="selected" class="my-bubble">
    <strong>Tokyo</strong>
  </InfoBubble>
</template>
```

## Differences from js-sdk-react

| js-sdk-react | js-sdk-vue |
|---|---|
| `onClick={fn}` | `@click="fn"` (or `:on-click`) |
| `className="x"` | `class="x"` |
| children | default slot |
| `useMapLoaded(): boolean` | `useMapLoaded(): ComputedRef<boolean>` |
| `<Markers states={newArray}>` | a plain array must be replaced; a reactive array is followed into |

Every component takes either `:state` (a state object the app owns) or the
individual props, as in js-sdk-react.

## For provider packages

`@mapconductor/js-sdk-vue/internal` holds the wiring a `vue-for-*` map view
needs (`useMapViewScope`, `useCollectAndRenderOverlays`, `useMapUISettings`,
`useMarkerRenderingSupport`, `useMapViewStyle`, ...). A view provides
`createMapContextValue()` / `provideMapContext()`, `provideMapViewScope()` and
`provideMapServiceRegistry()`, renders its default slot, and draws each info
bubble entry's `content()` inside an `InfoBubbleOverlay`: `<InfoBubble>`
teleports the bubble into that element.

## Tests

```shell
npm run build && npm test   # happy-dom; tests run against dist/
```
