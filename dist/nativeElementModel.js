export function validCoordinate(value) {
    return Number.isFinite(value?.latitude) && Math.abs(value.latitude) <= 90
        && Number.isFinite(value?.longitude) && Math.abs(value.longitude) <= 180;
}
export function normalizeMapConfig(value) {
    const center = value.center && validCoordinate(value.center) ? value.center : { latitude: 39.9087, longitude: 116.3975 };
    const maxSearchRadius = Math.min(10000, Math.max(100, Number.isFinite(value.maxSearchRadius) ? value.maxSearchRadius : 10000));
    const ids = new Set();
    const markers = (Array.isArray(value.markers) ? value.markers : []).filter(marker => {
        if (!marker || typeof marker.id !== 'string' || !marker.id || ids.has(marker.id) || !validCoordinate(marker))
            return false;
        ids.add(marker.id);
        return true;
    }).slice(0, 100).map(marker => ({ id: marker.id, latitude: marker.latitude, longitude: marker.longitude,
        title: marker.title ?? '', draggable: marker.draggable === true }));
    return { center: { latitude: center.latitude, longitude: center.longitude },
        ...(value.userLocation && validCoordinate(value.userLocation)
            ? { userLocation: { latitude: value.userLocation.latitude, longitude: value.userLocation.longitude } } : {}),
        zoom: Math.min(20, Math.max(3, Number.isFinite(value.zoom) ? value.zoom : 14)), markers,
        selectable: value.selectable !== false, gestures: value.gestures !== false, dark: value.dark === true,
        pitch: Math.max(0, Math.min(60, Number.isFinite(value.pitch) ? value.pitch : 0)),
        bearing: Number.isFinite(value.bearing) ? value.bearing % 360 : 0, maxSearchRadius,
        reverseQuery: value.reverseQuery && Number.isFinite(value.reverseQuery.id) && validCoordinate(value.reverseQuery.center) ? { id: value.reverseQuery.id, center: { ...value.reverseQuery.center } } : undefined,
        query: value.query && Number.isFinite(value.query.id) && validCoordinate(value.query.center)
            ? { id: value.query.id, page: Math.max(1, Math.floor(Number.isFinite(value.query.page) ? value.query.page : 1)), pageSize: Math.max(1, Math.min(30, Math.floor(Number.isFinite(value.query.pageSize) ? value.query.pageSize : 20))), center: { ...value.query.center }, keyword: String(value.query.keyword ?? '').trim().slice(0, 80), radius: Math.min(maxSearchRadius, Math.max(100, Number.isFinite(value.query.radius) ? value.query.radius : 1500)) } : undefined };
}
export function playableVideoUrl(value, allowRelative = false) {
    // PrimJS 不依赖 URL 构造器；原生保持 HTTP(S)，浏览器允许受限相对资源。
    if (typeof value !== 'string' || !value || value.length > 8192 || /[\u0000-\u0020\u007f\\]/.test(value))
        return '';
    if (/^https?:\/\/[^/?#@]+(?:[/?#].*)?$/.test(value))
        return value;
    if (allowRelative && !/^[a-z][a-z0-9+.-]*:/i.test(value) && !value.startsWith('//') && !value.startsWith('?') && !value.startsWith('#'))
        return value;
    return '';
}
