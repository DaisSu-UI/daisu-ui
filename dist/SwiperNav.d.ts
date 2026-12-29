import type { CSSProperties } from '@lynx-js/types';
export type SwiperNavProps = {
    current?: number;
    total?: number;
    type?: 'dots' | 'dots-bar' | 'fraction';
    indicatorPosition?: 'left' | 'top-left' | 'top' | 'top-right' | 'bottom-left' | 'bottom' | 'bottom-right' | 'right';
    minShowNum?: number;
    showControls?: boolean;
    hidePrev?: boolean;
    hideNext?: boolean;
    onChange?: (event: {
        dir: 'prev' | 'next';
    }) => void;
    onSelect?: (index: number) => void;
    className?: string;
    style?: CSSProperties;
};
export declare function SwiperNav(props: SwiperNavProps): import("@lynx-js/react").JSX.Element;
