import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, TouchEvent, MouseEvent } from '@lynx-js/types';
import type { SignatureResult, SignatureStroke } from './signatureModel.js';
export type { SignaturePoint, SignatureResult, SignatureStroke } from './signatureModel.js';
export type SignatureRef = {
    init: (forceUpdate?: boolean) => Promise<void>;
    clear: () => void;
    confirm: () => SignatureResult;
    revoke: () => void;
    restore: () => void;
};
export type SignatureFooter = SignatureRef & {
    currentStep: number;
    historyList: readonly SignatureStroke[];
    canUndo: boolean;
    canRedo: boolean;
};
export type SignatureProps = {
    width?: number | string;
    height?: number;
    penColor?: string;
    lineWidth?: number;
    backgroundColor?: string;
    exportScale?: number;
    disabled?: boolean;
    disableScroll?: boolean;
    enableHistory?: boolean;
    step?: number;
    pressure?: boolean;
    minWidth?: number;
    maxWidth?: number;
    minSpeed?: number;
    clearText?: string;
    confirmText?: string;
    revokeText?: string;
    restoreText?: string;
    renderFooter?: (actions: SignatureFooter) => ReactNode;
    onStart?: (event: TouchEvent | MouseEvent) => void;
    onSigning?: (event: TouchEvent | MouseEvent) => void;
    onEnd?: (event: TouchEvent | MouseEvent) => void;
    onConfirm?: (result: SignatureResult) => void;
    onClear?: () => void;
    className?: string;
    style?: CSSProperties;
};
export type Rect = {
    left: number;
    top: number;
    width: number;
    height: number;
};
export type Input = TouchEvent | MouseEvent;
export type RawPoint = {
    x: number;
    y: number;
    time: number;
};
export type Gesture = {
    id?: number;
    ticket: number;
    raw: RawPoint[];
    rect?: Rect;
    stroke: SignatureStroke;
    ended?: Input;
};
export declare const Signature: (props: SignatureProps & import("react").RefAttributes<SignatureRef>) => React.ReactElement | null;
