import { MapView } from "./MapView.jsx";
import { Button } from "./Button.jsx";
import { Icon } from "./Icon.jsx";
import { MapLocationRoot, MapLocationFrame, MapLocationStage, MapLocationControl, MapLocationAddress, MapLocationName, MapLocationDetail, MapLocationStatus } from "./primitives/MapLocation.jsx";
/** 轻量只读位置详情：允许地图手势，固定地点标记；不查询附近地点、不申请定位、不提供选点回调。 */
export function MapLocation(props) {
    return <MapLocationRoot {...props} render={({ place, key, markers, center, zoom, threeD, toggleDimension, recenter, addressHeight, measureAddress, receiveRegion, receiveError, ready, localeText, error, dark }) => <MapLocationFrame className={`ui-map-location ${props.className ?? ''}`} style={props.style}>
    <MapLocationStage className="ui-map-location-stage">
      {place && center ? <MapView key={key} mode={props.mode} center={center} markers={markers} selectable={false} gestures zoom={zoom} dark={dark} pitch={threeD ? 48 : 0} bearing={threeD ? -18 : 0} style={{ height: '100%' }} onRegionChange={receiveRegion} onReady={ready} onError={receiveError}/> : <MapLocationStatus className="ui-map-location-empty">{localeText('mapLocation.empty')}</MapLocationStatus>}
      {error ? <MapLocationStatus className="ui-map-location-error" style={{ top: `${Math.max(0, props.statusBarHeight ?? 0) + 68}px` }}>{error}</MapLocationStatus> : null}
    </MapLocationStage>
    <MapLocationControl className="ui-map-location-back" style={{ top: `${Math.max(0, props.statusBarHeight ?? 0) + 12}px` }}><Button icon={<Icon name="left" size={24} color="var(--cso-ui-text)"/>} accessibilityLabel={localeText('navbar.back')} onTap={props.onBack} tone="info" variant="plain" effect="glass" round size="large"/></MapLocationControl>
    {place ? <MapLocationControl className="ui-map-location-recenter" style={{ bottom: `${addressHeight + 16}px` }}><Button icon={<Icon name="locate" size={24} color="var(--cso-ui-text)"/>} accessibilityLabel={localeText('mapLocation.recenter')} onTap={recenter} tone="info" variant="plain" effect="glass" round size="large"/></MapLocationControl> : null}
    {place && props.showDimensionControl !== false ? <MapLocationControl className="ui-map-location-dimension" style={{ bottom: `${addressHeight + 28}px` }}><Button icon={<text>{threeD ? '2D' : '3D'}</text>} accessibilityLabel={localeText(threeD ? 'mapLocation.switch2D' : 'mapLocation.switch3D')} onTap={toggleDimension} tone="info" variant="plain" effect="glass" round size="large"/></MapLocationControl> : null}
    {place ? <MapLocationAddress className="ui-map-location-address" bindlayoutchange={event => {
                'background only';
                measureAddress(event.detail.height);
            }} style={{ paddingBottom: `${16 + Math.max(0, props.safeAreaBottom ?? 0)}px` }}>
      <MapLocationName className="ui-map-location-name">{place.name || place.address || `${place.latitude.toFixed(6)}, ${place.longitude.toFixed(6)}`}</MapLocationName>
      {place.address ? <MapLocationDetail className="ui-map-location-detail">{place.address}</MapLocationDetail> : null}
      <MapLocationDetail className="ui-map-location-coordinate">{place.latitude.toFixed(6)}, {place.longitude.toFixed(6)}</MapLocationDetail>
    </MapLocationAddress> : null}
  </MapLocationFrame>}/>;
}
