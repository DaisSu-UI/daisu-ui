export type MapCoordinate = {
    latitude: number;
    longitude: number;
};
export type MapMarker = MapCoordinate & {
    id: string;
    title?: string;
    draggable?: boolean;
};
export type MapAddressComponents = {
    province?: string;
    city?: string;
    district?: string;
    adcode?: string;
    township?: string;
    street?: string;
    streetNumber?: string;
};
export type MapSelectionSource = 'location' | 'map' | 'poi' | 'saved';
export type MapPlace = MapCoordinate & {
    id: string;
    name: string;
    address: string;
    distance?: number;
    coordinateSystem?: 'gcj02';
    source?: MapSelectionSource;
    poiId?: string;
    poiCoordinate?: MapCoordinate;
    addressComponents?: MapAddressComponents;
    matchBasis?: 'building-area' | 'building-name' | 'nearby-building' | 'site-area' | 'poi' | 'address' | 'coordinate';
};
export type MapReverseQuery = {
    id: number;
    center: MapCoordinate;
};
export type MapAddressResult = {
    name?: string;
    address?: string;
    addressComponents?: MapAddressComponents;
    geocoding?: import('./mapLocationMatch.js').MapLocationGeocoding;
};
export type MapAddressSignal = {
    type: 'address';
    requestId: number;
    center: MapCoordinate;
    result?: MapAddressResult;
    message?: string;
};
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
export type MapErrorSignal = {
    type: 'error';
    message: string;
};
export type MapPlacesSignal = {
    type: 'places';
    requestId: number;
    places: MapPlace[];
    message?: string;
    page?: number;
    total?: number;
    hasMore?: boolean;
};
export type MapSignal = MapPositionSignal | MapErrorSignal | MapPlacesSignal | MapAddressSignal;
export type VideoSignal = {
    type: 'ready' | 'play' | 'pause' | 'timeupdate' | 'ended' | 'error' | 'escape';
    currentTime: number;
    duration: number;
    message?: string;
};
export declare function validCoordinate(value: MapCoordinate): boolean;
export declare function normalizeMapConfig(value: Partial<MapConfig>): MapConfig;
export declare function playableVideoUrl(value: string, allowRelative?: boolean): string;
