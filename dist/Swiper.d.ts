import { useMainThreadRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, MainThread } from '@lynx-js/types';
import type { ImgMode } from './imgModel.js';
export type SwiperItem = string | Record<string, unknown>;
export type SwiperChangeSource = 'autoplay' | 'touch' | 'nav';
export type SwiperIndicator = {
    type?: 'dots' | 'dots-bar' | 'fraction';
    minShowNum?: number;
    showControls?: boolean;
};
export type SwiperRef = {
    swipeTo: (index: number) => void;
    swipeNext: () => void;
    swipePrev: () => void;
};
export type SwiperProps = {
    list: readonly SwiperItem[];
    current?: number;
    defaultCurrent?: number;
    onChange?: (current: number, source: SwiperChangeSource) => void;
    onClick?: (index: number, item: SwiperItem) => void;
    autoplay?: boolean;
    interval?: number;
    duration?: number;
    loop?: boolean;
    height?: number | string;
    displayMultipleItems?: number;
    previousMargin?: number;
    nextMargin?: number;
    neighborHeight?: number;
    indicator?: boolean | SwiperIndicator;
    indicatorPosition?: 'left' | 'top-left' | 'top' | 'top-right' | 'bottom-left' | 'bottom' | 'bottom-right' | 'right';
    valueKey?: string;
    textKey?: string;
    imageMode?: ImgMode;
    renderItem?: (options: {
        item: SwiperItem;
        index: number;
    }) => ReactNode;
    renderIndicator?: (options: {
        current: number;
        total: number;
    }) => ReactNode;
    customIndicatorClass?: string;
    customItemClass?: string;
    customPrevClass?: string;
    customNextClass?: string;
    customTextClass?: string;
    customTextStyle?: CSSProperties;
    className?: string;
    style?: CSSProperties;
};
export type CardFrames = ReturnType<typeof useMainThreadRef<Record<number, MainThread.Element | undefined>>>;
/** Horizontal paging and touch animations run in lynx-ui's main-thread Swiper. */
export declare const Swiper: (props: SwiperProps & import("react").RefAttributes<SwiperRef>) => React.ReactElement | null;
