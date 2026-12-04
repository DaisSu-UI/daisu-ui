import type { CSSProperties } from '@lynx-js/types';
import type { MapPlace, MapErrorSignal } from './nativeElementModel.js';
import type { ElementMode } from './nativeElementBackend.js';
import { MapView } from './MapView.js';
import { Navbar } from './Navbar.js';
import { MapLocationRoot, MapLocationFrame, MapLocationStage, MapLocationAddress, MapLocationName, MapLocationDetail, MapLocationStatus } from './primitives/MapLocation.js';

export type MapLocationProps = {
  /** 只读 GCJ-02 位置；仅由消费方更新。无效坐标或 null 时显示缺省状态，不绘制替代地点。 */
  value: MapPlace | null;
  /** 默认 true；隐藏路由须设为 false 以卸载地图并释放资源。 */
  active?: boolean;
  mode?: ElementMode;
  dark?: boolean;
  /** 首次展示或消费方替换位置时的缩放级别，默认 16.7。 */
  zoom?: number;
  statusBarHeight?: number;
  safeAreaBottom?: number;
  className?: string;
  style?: CSSProperties;
  onBack?: () => void;
  onError?: (event: MapErrorSignal) => void;
};

/** 轻量只读位置详情：允许地图手势，固定地点标记；不查询附近地点、不申请定位、不提供选点回调。 */
export function MapLocation(props: MapLocationProps) {
  return <MapLocationRoot {...props} render={({ place, key, markers, center, zoom, receiveRegion, receiveError, ready, localeText, error, dark }) => <MapLocationFrame className={`ui-map-location ${props.className ?? ''}`} style={props.style}>
    <Navbar title={localeText('mapLocation.title')} statusBarHeight={props.statusBarHeight} onBack={props.onBack} />
    <MapLocationStage className="ui-map-location-stage">
      {place && center ? <MapView key={key} mode={props.mode} center={center} markers={markers} selectable={false} gestures zoom={zoom} dark={dark} pitch={48} bearing={-18} style={{ height: '100%' }} onRegionChange={receiveRegion} onReady={ready} onError={receiveError} /> : <MapLocationStatus className="ui-map-location-empty">{localeText('mapLocation.empty')}</MapLocationStatus>}
      {error ? <MapLocationStatus className="ui-map-location-error">{error}</MapLocationStatus> : null}
    </MapLocationStage>
    {place ? <MapLocationAddress className="ui-map-location-address" style={{ paddingBottom: `${16 + Math.max(0, props.safeAreaBottom ?? 0)}px` }}>
      <MapLocationName className="ui-map-location-name">{place.name || place.address || `${place.latitude.toFixed(6)}, ${place.longitude.toFixed(6)}`}</MapLocationName>
      {place.address ? <MapLocationDetail className="ui-map-location-detail">{place.address}</MapLocationDetail> : null}
      <MapLocationDetail className="ui-map-location-coordinate">{place.latitude.toFixed(6)}, {place.longitude.toFixed(6)}</MapLocationDetail>
    </MapLocationAddress> : null}
  </MapLocationFrame>} />;
}
