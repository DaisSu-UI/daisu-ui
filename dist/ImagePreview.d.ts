import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { ButtonEffect, ButtonGlassOptions } from "./Button.jsx";
import type { ImageSaveAdapter, ImageSaveResultEvent } from './imageSave.js';
import type { ImagePreviewSharedTransition } from "./ImagePreviewMotion.jsx";
export type { ImagePreviewSharedTransition } from "./ImagePreviewMotion.jsx";
import type { ImagePreviewGestureConfig, ImagePreviewSlideConfig, ImagePreviewSlideEvent } from './imagePreviewConfig.js';
export type { ImagePreviewGestureConfig, ImagePreviewSlideConfig, ImagePreviewInitialAlignment, ImagePreviewSlideEvent } from './imagePreviewConfig.js';
export type ImagePreviewOptions = {
    /** 双指与双击缩放，默认 true。 */
    zoomable?: boolean;
    /** 相对等比完整图片的最大倍率，默认 3，范围 1–20。 */
    maxScale?: number;
    /** 双击放大倍率，默认 2，不超过 maxScale。 */
    doubleTapScale?: number;
    /** 原始倍率下向下拖动关闭，默认 true；放大时仅移动图片。 */
    swipeToClose?: boolean;
    /** 主线程缩放、初始位置、惯性与分页缓存配置。 */
    gestureConfig?: ImagePreviewGestureConfig;
    /** 主线程滑动退出方向、范围、缩放、背景与回弹配置。swipeToClose=false 时关闭退出手势。 */
    slideConfig?: ImagePreviewSlideConfig;
    /** 后台线程观察拖动开始、位移（最多约每32ms）及松手；不用于同步改变几何。 */
    onSlidingPage?: (event: ImagePreviewSlideEvent) => void;
    /** 预览视口内被状态栏占用的高度（逻辑 px）；不包含已由宿主避开的区域。 */
    statusBarHeight?: number;
    /** Optional thumbnail → fitted full image transition; missing/offscreen sources fade. */
    sharedTransition?: ImagePreviewSharedTransition;
    buttonEffect?: ButtonEffect;
    buttonGlass?: ButtonGlassOptions;
    closeIconColor?: string;
    images?: readonly string[];
    startPosition?: number;
    showIndex?: boolean;
    loop?: boolean;
    closeable?: boolean;
    closeIcon?: string;
    closeIconPosition?: 'top-left' | 'top-right';
    closeOnClick?: boolean;
    zIndex?: number;
    onOpen?: () => void;
    onClose?: () => void;
    onChange?: (index: number) => void;
    onClick?: (index: number) => void;
    onLongPress?: (index: number) => void;
    /** 默认 true；仅配置保存适配器后，长按才显示保存菜单。 */
    saveable?: boolean;
    /** 覆盖 ConfigProvider.imageSaveAdapter；null 禁用，undefined 继承。 */
    saveAdapter?: ImageSaveAdapter | null;
    onSaveResult?: (event: ImageSaveResultEvent) => void;
    /** 宿主可据此协调返回键：先关闭菜单，再关闭预览。 */
    onSaveMenuChange?: (show: boolean) => void;
};
export type ImagePreviewSlot = {
    current: number;
    total: number;
    images: readonly string[];
    close: () => void;
};
export type ImagePreviewProps = ImagePreviewOptions & {
    show?: boolean;
    onShowChange?: (show: boolean) => void;
    options?: ImagePreviewOptions;
    requestKey?: number;
    rootPortal?: boolean;
    duration?: number;
    renderClose?: (close: () => void) => ReactNode;
    renderIndicator?: (info: {
        current: number;
        total: number;
    }) => ReactNode;
    renderContent?: (info: ImagePreviewSlot) => ReactNode;
    className?: string;
    style?: CSSProperties;
};
export type ImagePreviewRef = {
    open: (input?: readonly string[] | ImagePreviewOptions) => void;
    close: () => void;
    setActive: (index: number) => void;
    /** 返回是否关闭了保存菜单；不会取消已提交的宿主写入。 */
    closeSaveMenu: () => boolean;
};
/** Native image fitting, main-thread paging and the shared scroll-locking overlay. */
export declare const ImagePreview: (props: ImagePreviewOptions & {
    show?: boolean;
    onShowChange?: (show: boolean) => void;
    options?: ImagePreviewOptions;
    requestKey?: number;
    rootPortal?: boolean;
    duration?: number;
    renderClose?: (close: () => void) => ReactNode;
    renderIndicator?: (info: {
        current: number;
        total: number;
    }) => ReactNode;
    renderContent?: (info: ImagePreviewSlot) => ReactNode;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<ImagePreviewRef>) => React.ReactElement | null;
