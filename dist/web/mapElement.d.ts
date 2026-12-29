import type { MapCoordinate, MapAddressComponents } from '../nativeElementModel.js';
import type { MapLocationGeocoding } from '../mapLocationMatch.js';
/** 仅在浏览器宿主入口配置，不传入 ReactLynx Bundle。 */
export type BrowserMapOptions = {
    key?: string;
    securityJsCode?: string;
    serviceHost?: string;
};
type BrowserLocationDetail = {
    addressComponents?: MapAddressComponents;
    name?: string;
    address?: string;
    poiId?: string;
    geocoding?: MapLocationGeocoding;
};
/** 使用已就绪地图的 SDK 和安全配置解析 GCJ-02 地址；失败保留坐标，由宿主决定提示。 */
export declare function resolveBrowserMapAddress(point: MapCoordinate): Promise<string | undefined>;
/** 使用逆地理地点名称与对应 POI 标识，不使用定位 SDK 的附近描述。 */
export declare function resolveBrowserMapLocation(point: MapCoordinate & {
    accuracy?: number;
}): Promise<BrowserLocationDetail | undefined>;
export declare function registerMapElement(config?: BrowserMapOptions): void;
export {};
