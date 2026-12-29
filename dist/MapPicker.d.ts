import type { CSSProperties } from "@lynx-js/types";
import type { MapCoordinate, MapPlace, MapAddressComponents } from "./nativeElementModel.js";
import type { ElementMode } from "./nativeElementBackend.js";
import type { MapLocationGeocoding } from "./mapLocationMatch.js";
export type MapPickerLocation = MapCoordinate & {
    /** 逆地理解析返回的地点名称，不要传入“在某处附近”等定位描述。 */
    name?: string;
    /** 逆地理结果能确认对应 POI 时提供，用于与附近列表去重；AOI ID 不得混用。 */
    poiId?: string;
    /** 逆地理建筑、POI 与区域候选；组件统一结合距离和定位精度匹配名称。 */
    geocoding?: MapLocationGeocoding;
    /** 定位精度，单位米；缺失时提示质量未知。 */
    accuracy?: number;
    /** 定位时间，Unix 毫秒；不要用地址解析完成时间替代定位时间。 */
    timestamp?: number;
    /** 逆地理编码得到的真实定位地址，失败时可省略。 */
    address?: string;
    addressComponents?: MapAddressComponents;
};
export type MapPickerLocationReply = {
    data?: MapPickerLocation;
    error?: string;
};
export type MapPickerProps = {
    /** 受控选址；null 表示未选中，父组件须在 onChange 中接收新值。 */
    value?: MapPlace | null;
    /** 非受控初始选址，仅首次读取；已有地址不会被首次自动定位覆盖。 */
    defaultValue?: MapPlace | null;
    /** 获取真实 GCJ-02 定位；返回取消函数，在页面隐藏或卸载时调用。 */
    requestLocation: (receive: (result: MapPickerLocationReply) => void) => (() => void) | void;
    /** 获取定位回包的总时限，包含重试，默认 20000 毫秒。设为 0 时由定位宿主处理超时。 */
    locationTimeout?: number;
    /** 可接受的定位精度上限，单位米，默认 100。 */
    maxLocationAccuracy?: number;
    /** 可接受的定位结果最大年龄，单位毫秒，默认 60000。 */
    maxLocationAge?: number;
    /** 定位结果过期或精度不达标时的重试次数，0–3，默认 1。 */
    locationRetryCount?: number;
    /** 隐藏搜索框，不占位；仍可拖动选址、查询附近地点。默认 false。 */
    hideSearch?: boolean;
    /** 显示定位精度及质量说明，默认 true；不影响定位质量校验。 */
    showLocationInfo?: boolean;
    /** 无设备定位、按地图中心搜索时显示说明，默认 true。 */
    showSearchCenterHint?: boolean;
    /** 关键词搜索半径，单位米，默认 10000，受 maxSearchRadius 限制。 */
    searchRadius?: number;
    /** 附近地点半径，单位米，默认 1500，受 maxSearchRadius 限制。 */
    nearbyRadius?: number;
    /** 所有地点查询的半径上限，单位米，100–10000，默认 10000。 */
    maxSearchRadius?: number;
    /** 首次定位完成前的底图中心，不作为真实定位或确认结果。 */
    defaultCenter?: MapCoordinate;
    /** 无设备定位时可按此 GCJ-02 中心搜索；不作为真实位置。 */
    searchCenter?: MapCoordinate;
    /** 地点查询/逆地理总时限（毫秒），默认 25000。 */
    queryTimeout?: number;
    /** 每页地点数，1–30，默认 20。 */
    pageSize?: number;
    /** 隐藏的路由须设置 false，以取消定位并释放地图。默认 true。 */
    active?: boolean;
    variant?: "picker" | "location";
    mode?: ElementMode;
    dark?: boolean;
    statusBarHeight?: number;
    safeAreaBottom?: number;
    /** 浮动面板层级，默认 10；嵌入弹层时应高于外层遮罩。 */
    panelZIndex?: number;
    className?: string;
    style?: CSSProperties;
    onChange?: (event: {
        place: MapPlace;
    }) => void;
    onConfirm?: (event: {
        place: MapPlace;
        location?: MapPickerLocation;
    }) => void;
    onCancel?: () => void;
};
/** 含地图、搜索、附近地点和 FloatingPanel 的可复用选址组件。 */
export declare function MapPicker(props: MapPickerProps): import("@lynx-js/react").JSX.Element;
