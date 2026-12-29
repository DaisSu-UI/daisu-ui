import type { MapCoordinate, MapPlace } from "./nativeElementModel.js";
export declare function locationErrorMessage(error: string, text?: (value: string) => string): string;
export declare function nearestPlace(places: readonly MapPlace[], center: MapCoordinate): MapPlace | null;
