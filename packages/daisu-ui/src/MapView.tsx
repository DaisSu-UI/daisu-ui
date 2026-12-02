import type { ElementMode } from './nativeElementBackend.js';
import type { CSSProperties } from '@lynx-js/types';
import { MapViewRoot, MapViewSurface, MapViewFrame, MapViewFallback } from './primitives/MapView.js';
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
export function MapView(props: MapViewProps) {
  return <MapViewRoot {...props} render={({ config, handleEvent, mode }) => mode !== 'none'
    ? <MapViewSurface className={`ui-map-view ${props.className ?? ''}`} style={{ width: '100%', height: '320px', ...props.style }} map-config={config} bindmapevent={handleEvent} />
    : <MapViewFrame className={`ui-native-element-fallback ${props.className ?? ''}`} style={props.style}><MapViewFallback>当前环境未提供地图能力，请检查宿主扩展或浏览器注册</MapViewFallback></MapViewFrame>} />;
}
