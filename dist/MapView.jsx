import { MapViewRoot, MapViewSurface, MapViewFrame, MapViewFallback } from "./primitives/MapView.jsx";
/** GCJ-02 坐标。原生使用宿主地图 SDK；浏览器使用高德 JSAPI 2.0。 */
export function MapView(props) {
    return <MapViewRoot {...props} render={({ config, handleEvent, mode }) => mode !== 'none'
            ? <MapViewSurface className={`ui-map-view ${props.className ?? ''}`} style={{ width: '100%', height: '320px', ...props.style }} map-config={config} bindmapevent={handleEvent}/>
            : <MapViewFrame className={`ui-native-element-fallback ${props.className ?? ''}`} style={props.style}><MapViewFallback>当前环境未提供地图能力，请检查宿主扩展或浏览器注册</MapViewFallback></MapViewFrame>}/>;
}
