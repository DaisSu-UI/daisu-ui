import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { LoadingProps } from "./Loading.jsx";
export type LoadmoreState = 'loading' | 'finished' | 'error';
export type LoadmoreProps = {
    state?: LoadmoreState;
    loadingText?: string;
    finishedText?: string;
    errorText?: string;
    loadingProps?: LoadingProps;
    loading?: ReactNode;
    finished?: ReactNode;
    error?: ReactNode;
    onReload?: () => void;
    className?: string;
    style?: CSSProperties;
};
export declare function Loadmore(props: LoadmoreProps): import("@lynx-js/react").JSX.Element;
