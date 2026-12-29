import type { ElementMode } from './nativeElementBackend.js';
import type { CSSProperties } from '@lynx-js/types';
import type { VideoSignal } from './nativeElementModel.js';
export type { VideoSignal } from './nativeElementModel.js';
export type VideoProps = {
    src: string;
    mode?: ElementMode;
    poster?: string;
    title?: string;
    onTap?: () => void;
    /** 浏览器未处于全屏时的 Escape 请求，预览弹层用它关闭自身。 */
    onEscape?: () => void;
    autoplay?: boolean;
    paused?: boolean;
    loop?: boolean;
    muted?: boolean;
    controls?: boolean;
    seekTime?: number;
    /** 每次定位请求递增，允许重复跳到同一秒。 */
    seekToken?: number;
    className?: string;
    style?: CSSProperties;
    onEvent?: (event: VideoSignal) => void;
    onError?: (event: VideoSignal) => void;
};
/** 嵌入式视频，默认自动选择浏览器或已注册的原生后端。默认不自动播放；切换页面/返回后台由宿主暂停。 */
export declare function Video(props: VideoProps): import("@lynx-js/react").JSX.Element;
