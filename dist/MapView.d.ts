import type { ElementMode } from './nativeElementBackend.js';
import type { CSSProperties } from '@lynx-js/types';
import type { MapConfig, MapPositionSignal, MapErrorSignal, MapPlacesSignal, MapAddressSignal } from './nativeElementModel.js';
export type { MapCoordinate, MapMarker, MapSignal, MapPositionSignal, MapErrorSignal, MapPlace, MapQuery, MapPlacesSignal, MapAddressSignal, MapReverseQuery, MapAddressResult, MapAddressComponents, MapSelectionSource } from './nativeElementModel.js';
export type MapViewProps = Partial<MapConfig> & {
    /** 默认 auto：内部识别平台并核对原生能力；browser 需要在宿主入口注册。 */
    mode?: ElementMode;
    className?: string;
    style?: CSSProperties;
    onReady?: (event: MapPositionSignal) => void;
    onRegionChange?: (event: MapPositionSignal) => void;
    onSelect?: (event: MapPositionSignal) => void;
    onMarkerTap?: (event: MapPositionSignal) => void;
    onMarkerDragEnd?: (event: MapPositionSignal) => void;
    onError?: (event: MapErrorSignal) => void;
    onAddress?: (event: MapAddressSignal) => void;
    onPlaces?: (event: MapPlacesSignal) => void;
};
/** GCJ-02 坐标。原生使用宿主地图 SDK；浏览器使用高德 JSAPI 2.0。 */
export declare function MapView(props: MapViewProps): import("@lynx-js/react").JSX.Element;
