import { fromLatLng, type GeoPoint, type GeoRectBounds } from '@mapconductor/js-sdk-core';

/** The closed ring around `bounds`, as `<Polyline bounds>` and `<Polygon bounds>` draw it; null when a corner is missing. */
export function boundsRing(bounds: GeoRectBounds): GeoPoint[] | null {
    const ne = bounds.northEast;
    const sw = bounds.southWest;
    if (!ne || !sw) return null;
    return [
        ne,
        fromLatLng({ latitude: sw.latitude, longitude: ne.longitude }),
        sw,
        fromLatLng({ latitude: ne.latitude, longitude: sw.longitude }),
        ne,
    ];
}
