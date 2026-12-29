import type { MapCoordinate, MapPlace, MapAddressResult, MapSelectionSource } from "./nativeElementModel.js";
import { matchMapLocation } from "./mapLocationMatch.js";
/** 名称匹配依据随结果返回，业务无需根据标题反推定位来源。 */
export declare function describeMapPlace(point: MapCoordinate, value: MapAddressResult & {
    poiId?: string;
    accuracy?: number;
}, source: MapSelectionSource, previous?: Parameters<typeof matchMapLocation>[1]): MapPlace;
export declare function withMapPlaceMetadata(place: MapPlace, source: MapSelectionSource): MapPlace;
