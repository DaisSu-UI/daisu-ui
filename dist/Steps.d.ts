import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type StepStatus = 'finished' | 'process' | 'wait' | 'error';
export type StepsProps = {
    active?: number;
    vertical?: boolean;
    dot?: boolean;
    space?: number | string;
    alignCenter?: boolean;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
};
export type StepProps = {
    title?: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    status?: StepStatus;
    className?: string;
    style?: CSSProperties;
};
export declare function Steps(props: StepsProps): import("@lynx-js/react").JSX.Element;
export declare function Step(props: StepProps): import("@lynx-js/react").JSX.Element;
