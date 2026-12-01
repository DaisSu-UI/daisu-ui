export type MapCoordinate = { latitude: number; longitude: number };
export type MapMarker = MapCoordinate & { id: string; title?: string; draggable?: boolean };
export type MapPlace = MapCoordinate & { id: string; name: string; address: string; distance?: number };
export type MapQuery = { id: number; center: MapCoordinate; keyword?: string; radius?: number };
export type MapConfig = {
  center: MapCoordinate;
  zoom: number;
  markers: readonly MapMarker[];
  selectable: boolean;
  gestures: boolean;
  dark: boolean;
  pitch: number;
  bearing: number;
  query?: MapQuery;
};
export type MapPositionSignal = MapCoordinate & {
  type: 'ready' | 'regionchange' | 'select' | 'markertap' | 'markerdragend';
  zoom: number;
  markerId?: string;
  source?: string;
};
export type MapErrorSignal = { type: 'error'; message: string };
export type MapPlacesSignal = { type: 'places'; requestId: number; places: MapPlace[]; message?: string };
export type MapSignal = MapPositionSignal | MapErrorSignal | MapPlacesSignal;
export type VideoSignal = {
  type: 'ready' | 'play' | 'pause' | 'timeupdate' | 'ended' | 'error' | 'escape';
  currentTime: number;
  duration: number;
  message?: string;
};
export function validCoordinate(value: MapCoordinate): boolean {
  return Number.isFinite(value?.latitude) && Math.abs(value.latitude) <= 90
    && Number.isFinite(value?.longitude) && Math.abs(value.longitude) <= 180;
}
export function normalizeMapConfig(value: Partial<MapConfig>): MapConfig {
  const center = value.center && validCoordinate(value.center) ? value.center : { latitude: 39.9087, longitude: 116.3975 };
  const ids = new Set<string>();
  const markers = (Array.isArray(value.markers) ? value.markers : []).filter(marker => {
    if (!marker || typeof marker.id !== 'string' || !marker.id || ids.has(marker.id) || !validCoordinate(marker)) return false;
    ids.add(marker.id); return true;
  }).slice(0, 100).map(marker => ({ id: marker.id, latitude: marker.latitude, longitude: marker.longitude,
    title: marker.title ?? '', draggable: marker.draggable === true }));
  return { center: { latitude: center.latitude, longitude: center.longitude },
    zoom: Math.min(20, Math.max(3, Number.isFinite(value.zoom) ? value.zoom! : 14)), markers,
    selectable: value.selectable !== false, gestures: value.gestures !== false, dark: value.dark === true,
    pitch: Math.max(0, Math.min(60, Number.isFinite(value.pitch) ? value.pitch! : 0)),
    bearing: Number.isFinite(value.bearing) ? value.bearing! % 360 : 0,
    query: value.query && Number.isFinite(value.query.id) && validCoordinate(value.query.center)
      ? { id: value.query.id, center: { ...value.query.center }, keyword: String(value.query.keyword ?? '').trim().slice(0, 80), radius: Math.min(10000, Math.max(100, Number.isFinite(value.query.radius) ? value.query.radius! : 1500)) } : undefined };
}
export function playableVideoUrl(value: string, allowRelative = false): string {
  // PrimJS 不依赖 URL 构造器；原生保持 HTTP(S)，浏览器允许受限相对资源。
  if (typeof value !== 'string' || !value || value.length > 8192 || /[\u0000-\u0020\u007f\\]/.test(value)) return '';
  if (/^https?:\/\/[^/?#@]+(?:[/?#].*)?$/.test(value)) return value;
  if (allowRelative && !/^[a-z][a-z0-9+.-]*:/i.test(value) && !value.startsWith('//') && !value.startsWith('?') && !value.startsWith('#')) return value;
  return '';
}
