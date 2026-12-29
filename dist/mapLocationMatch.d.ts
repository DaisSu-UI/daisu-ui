import type { MapCoordinate } from "./nativeElementModel.js";
/** 逆地理候选的坐标用于匹配，不用于替换设备定位坐标。 */
export type MapLocationCandidate = Partial<MapCoordinate> & {
    id?: string;
    name: string;
    distance?: number;
    typeCode?: string;
    parentId?: string;
};
export type MapLocationArea = MapLocationCandidate & {
    /** 高德 AOI 边界距离；明确返回 0 才表示定位点位于区域内。 */
    distance?: number;
    area?: number;
};
export type MapLocationGeocoding = {
    buildingName?: string;
    pois?: MapLocationCandidate[];
    areas?: MapLocationArea[];
};
type Location = MapCoordinate & {
    name?: string;
    poiId?: string;
    accuracy?: number;
    geocoding?: MapLocationGeocoding;
};
export declare function mapLocationDistance(a: MapCoordinate, b: MapCoordinate): number;
/** 不依赖服务列表顺序；AOI ID 不得冒充 POI ID。 */
export declare function matchMapLocation(location: Location, previous?: Location): {
    name?: string;
    poiId?: string;
};
export {};
