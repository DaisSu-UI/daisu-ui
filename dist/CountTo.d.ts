import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type CountToRef = {
    start: () => void;
    pause: () => void;
    reset: () => void;
};
export type CountToProps = {
    startVal?: number;
    endVal?: number;
    duration?: number;
    autoStart?: boolean;
    decimals?: number;
    decimal?: string;
    separator?: string;
    prefix?: ReactNode;
    suffix?: ReactNode;
    useEasing?: boolean;
    fontSize?: number;
    color?: string;
    type?: 'default' | 'primary' | 'error' | 'warning' | 'alert' | 'success' | 'info';
    onMounted?: () => void;
    onFinish?: () => void;
    children?: ReactNode | ((value: number, formatted: string) => ReactNode);
    className?: string;
    style?: CSSProperties;
};
export declare const CountTo: (props: CountToProps & import("react").RefAttributes<CountToRef>) => React.ReactElement | null;
