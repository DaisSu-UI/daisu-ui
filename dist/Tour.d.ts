import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { BubbleRect } from './bubblePosition.js';
export type TourStep = {
    element: string;
    content: string;
    padding?: number;
    offset?: number;
    placement?: 'auto' | 'top' | 'bottom' | 'left' | 'right';
};
export type TourStepEvent = {
    prevCurrent: number;
    current: number;
    total: number;
    isElementInTop: boolean;
};
export type TourEndEvent = {
    current: number;
    total: number;
};
export type TourRenderState = {
    current: number;
    total: number;
    step: TourStep;
    elementInfo: BubbleRect;
    prev: () => void;
    next: () => void;
    skip: () => void;
    finish: () => void;
};
export type TourRef = {
    handlePrev: () => void;
    handleNext: () => void;
    handleSkip: () => void;
    handleFinish: () => void;
    updatePosition: () => void;
};
export type TourProps = {
    show?: boolean;
    onShowChange?: (show: boolean) => void;
    steps: readonly TourStep[];
    current?: number;
    defaultCurrent?: number;
    onCurrentChange?: (current: number) => void;
    onChange?: (event: {
        current: number;
    }) => void;
    mask?: boolean;
    maskColor?: string;
    offset?: number;
    duration?: number;
    borderRadius?: number;
    padding?: number;
    prevText?: string;
    nextText?: string;
    skipText?: string;
    finishText?: string;
    highlightStyle?: CSSProperties;
    clickMaskNext?: boolean;
    zIndex?: number;
    showTourButtons?: boolean;
    rootPortal?: boolean;
    missingStrategy?: 'skip' | 'stop' | 'hide';
    /** Await host/scroll-view positioning before native target measurement. */
    scrollToTarget?: (step: TourStep, index: number) => void | Promise<void>;
    /** Optional scoped native measurement, e.g. a NodesRef from the caller. */
    getTargetRect?: (step: TourStep, index: number) => BubbleRect | null | Promise<BubbleRect | null>;
    onPrev?: (event: TourStepEvent) => void;
    onNext?: (event: TourStepEvent) => void;
    onFinish?: (event: TourEndEvent) => void;
    onSkip?: (event: TourEndEvent) => void;
    onError?: (event: {
        message: string;
        element: string;
    }) => void;
    renderContent?: (state: TourRenderState) => ReactNode;
    renderHighlight?: (state: TourRenderState) => ReactNode;
    renderPrev?: (state: TourRenderState) => ReactNode;
    renderNext?: (state: TourRenderState) => ReactNode;
    renderSkip?: (state: TourRenderState) => ReactNode;
    renderFinish?: (state: TourRenderState) => ReactNode;
    className?: string;
    style?: CSSProperties;
};
export declare const Tour: (props: TourProps & import("react").RefAttributes<TourRef>) => React.ReactElement | null;
