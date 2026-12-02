export type MapCoordinate = { latitude: number; longitude: number };
export type MapMarker = MapCoordinate & { id: string; title?: string; draggable?: boolean };
export type MapAddressComponents = { province?: string; city?: string; district?: string; adcode?: string; township?: string; street?: string; streetNumber?: string };
export type MapSelectionSource = 'location' | 'map' | 'poi' | 'saved';
export type MapPlace = MapCoordinate & {
  id: string; name: string; address: string; distance?: number;
  coordinateSystem?: 'gcj02'; source?: MapSelectionSource; poiId?: string;
  poiCoordinate?: MapCoordinate; addressComponents?: MapAddressComponents;
  matchBasis?: 'building-area' | 'building-name' | 'nearby-building' | 'site-area' | 'poi' | 'address' | 'coordinate';
};
export type MapReverseQuery = { id: number; center: MapCoordinate };
export type MapAddressResult = { name?: string; address?: string; addressComponents?: MapAddressComponents; geocoding?: import('./mapLocationMatch.js').MapLocationGeocoding };
export type MapAddressSignal = { type: 'address'; requestId: number; center: MapCoordinate; result?: MapAddressResult; message?: string };
export type MapQuery = {
  id: number;
  center: MapCoordinate;
  keyword?: string;
  /** 页码从 1 开始，每页最多 30 条。 */
  page?: number;
  pageSize?: number;
  /** 搜索半径，单位米，默认 1500；受 maxSearchRadius 限制。 */
  radius?: number;
};
export type MapConfig = {
  center: MapCoordinate;
  /** GCJ-02 真实定位坐标，绘制独立蓝点；不改变相机，也不启动定位服务。 */
  userLocation?: MapCoordinate;
  zoom: number;
  markers: readonly MapMarker[];
  selectable: boolean;
  gestures: boolean;
  dark: boolean;
  pitch: number;
  bearing: number;
  /** 搜索半径上限，单位米，100–10000，默认 10000；不限制地图拖动范围。 */
  maxSearchRadius: number;
  query?: MapQuery;
  reverseQuery?: MapReverseQuery;
};
export type MapPositionSignal = MapCoordinate & {
  type: 'ready' | 'regionchange' | 'select' | 'markertap' | 'markerdragend';
  zoom: number;
  markerId?: string;
  source?: string;
};
export type MapErrorSignal = { type: 'error'; message: string };
export type MapPlacesSignal = { type: 'places'; requestId: number; places: MapPlace[]; message?: string; page?: number; total?: number; hasMore?: boolean };
export type MapSignal = MapPositionSignal | MapErrorSignal | MapPlacesSignal | MapAddressSignal;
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
  const maxSearchRadius = Math.min(10000, Math.max(100, Number.isFinite(value.maxSearchRadius) ? value.maxSearchRadius! : 10000));
  const ids = new Set<string>();
  const markers = (Array.isArray(value.markers) ? value.markers : []).filter(marker => {
    if (!marker || typeof marker.id !== 'string' || !marker.id || ids.has(marker.id) || !validCoordinate(marker)) return false;
    ids.add(marker.id); return true;
  }).slice(0, 100).map(marker => ({ id: marker.id, latitude: marker.latitude, longitude: marker.longitude,
    title: marker.title ?? '', draggable: marker.draggable === true }));
  return { center: { latitude: center.latitude, longitude: center.longitude },
    ...(value.userLocation && validCoordinate(value.userLocation)
      ? { userLocation: { latitude: value.userLocation.latitude, longitude: value.userLocation.longitude } } : {}),
    zoom: Math.min(20, Math.max(3, Number.isFinite(value.zoom) ? value.zoom! : 14)), markers,
    selectable: value.selectable !== false, gestures: value.gestures !== false, dark: value.dark === true,
    pitch: Math.max(0, Math.min(60, Number.isFinite(value.pitch) ? value.pitch! : 0)),
    bearing: Number.isFinite(value.bearing) ? value.bearing! % 360 : 0, maxSearchRadius,
    reverseQuery: value.reverseQuery && Number.isFinite(value.reverseQuery.id) && validCoordinate(value.reverseQuery.center) ? { id: value.reverseQuery.id, center: { ...value.reverseQuery.center } } : undefined,
    query: value.query && Number.isFinite(value.query.id) && validCoordinate(value.query.center)
      ? { id: value.query.id, page: Math.max(1, Math.floor(Number.isFinite(value.query.page) ? value.query.page! : 1)), pageSize: Math.max(1, Math.min(30, Math.floor(Number.isFinite(value.query.pageSize) ? value.query.pageSize! : 20))), center: { ...value.query.center }, keyword: String(value.query.keyword ?? '').trim().slice(0, 80), radius: Math.min(maxSearchRadius, Math.max(100, Number.isFinite(value.query.radius) ? value.query.radius! : 1500)) } : undefined };
}
export function playableVideoUrl(value: string, allowRelative = false): string {
  // PrimJS 不依赖 URL 构造器；原生保持 HTTP(S)，浏览器允许受限相对资源。
  if (typeof value !== 'string' || !value || value.length > 8192 || /[\u0000-\u0020\u007f\\]/.test(value)) return '';
  if (/^https?:\/\/[^/?#@]+(?:[/?#].*)?$/.test(value)) return value;
  if (allowRelative && !/^[a-z][a-z0-9+.-]*:/i.test(value) && !value.startsWith('//') && !value.startsWith('?') && !value.startsWith('#')) return value;
  return '';
}
