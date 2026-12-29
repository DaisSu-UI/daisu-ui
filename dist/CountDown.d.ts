import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { TimeData } from './countDownModel.js';
export type CountDownRef = {
    start: () => void;
    pause: () => void;
    reset: () => void;
};
export type CountDownProps = {
    time?: number;
    millisecond?: boolean;
    autoStart?: boolean;
    format?: string;
    onChange?: (current: TimeData) => void;
    onFinish?: () => void;
    children?: ReactNode | ((current: TimeData) => ReactNode);
    className?: string;
    style?: CSSProperties;
};
export declare const CountDown: (props: CountDownProps & import("react").RefAttributes<CountDownRef>) => React.ReactElement | null;
