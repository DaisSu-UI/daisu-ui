import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type NoticeBarClick = {
    index: number;
    text: string;
};
export type NoticeBarRef = {
    reset: () => void;
};
export type NoticeBarProps = {
    text?: string | readonly string[];
    type?: 'warning' | 'alert' | 'info' | 'danger';
    scrollable?: boolean;
    delay?: number;
    speed?: number;
    closable?: boolean;
    wrapable?: boolean;
    direction?: 'horizontal' | 'vertical';
    prefix?: ReactNode;
    suffix?: ReactNode;
    color?: string;
    backgroundColor?: string;
    children?: ReactNode;
    onClose?: () => void;
    onNext?: (index: number) => void;
    onClick?: (event: NoticeBarClick) => void;
    className?: string;
    style?: CSSProperties;
};
export declare const NoticeBar: (props: NoticeBarProps & import("react").RefAttributes<NoticeBarRef>) => React.ReactElement | null;
export type ContentProps = Pick<NoticeBarProps, 'children' | 'onNext' | 'onClick'> & {
    items: string[];
    scrollable: boolean;
    multiLine: boolean;
    direction: 'horizontal' | 'vertical';
    speed: number;
    delay: number;
};
