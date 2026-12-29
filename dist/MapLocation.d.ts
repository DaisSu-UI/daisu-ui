import type { CSSProperties } from '@lynx-js/types';
import type { MapPlace, MapErrorSignal } from './nativeElementModel.js';
import type { ElementMode } from './nativeElementBackend.js';
export type MapLocationProps = {
    /** 只读 GCJ-02 位置；仅由消费方更新。无效坐标或 null 时显示缺省状态，不绘制替代地点。 */
    value: MapPlace | null;
    /** 默认 true；隐藏路由须设为 false 以卸载地图并释放资源。 */
    active?: boolean;
    mode?: ElementMode;
    dark?: boolean;
    /** 首次展示或消费方替换位置时的缩放级别，默认 16.7。 */
    zoom?: number;
    /** 显示 2D/3D 切换按钮，默认 true；首次展示为 2D，仅切换视角。 */
    showDimensionControl?: boolean;
    statusBarHeight?: number;
    safeAreaBottom?: number;
    className?: string;
    style?: CSSProperties;
    onBack?: () => void;
    onError?: (event: MapErrorSignal) => void;
};
/** 轻量只读位置详情：允许地图手势，固定地点标记；不查询附近地点、不申请定位、不提供选点回调。 */
export declare function MapLocation(props: MapLocationProps): import("@lynx-js/react").JSX.Element;
