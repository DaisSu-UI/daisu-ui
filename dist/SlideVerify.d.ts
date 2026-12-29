import type { HapticFeedbackProps, HapticFeedbackType } from './haptics.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type SlideVerifyRef = {
    init: () => Promise<void>;
    reset: () => void;
};
export type SlideVerifyProps = HapticFeedbackProps & {
    /** 验证成功的反馈类型；默认light，优先于通用hapticFeedbackType。 */
    successHapticFeedbackType?: HapticFeedbackType;
    /** 验证失败的反馈类型；默认medium，取消手势不触发。 */
    failureHapticFeedbackType?: HapticFeedbackType;
    width?: number | string;
    height?: number | string;
    tolerance?: number;
    text?: ReactNode;
    successText?: ReactNode;
    disabled?: boolean;
    backgroundColor?: string;
    activeBackgroundColor?: string;
    icon?: string;
    successIcon?: string;
    iconSize?: number;
    successIconSize?: number;
    renderIcon?: ReactNode;
    renderSuccessIcon?: ReactNode;
    onSuccess?: () => void;
    onFail?: () => void;
    className?: string;
    style?: CSSProperties;
};
export type Pointer = {
    x?: number;
    clientX?: number;
    touches?: {
        x?: number;
        clientX?: number;
        identifier?: number;
    }[];
    changedTouches?: {
        x?: number;
        clientX?: number;
        identifier?: number;
    }[];
};
export type Dimensions = {
    width: number;
    height: number;
};
export type Drag = {
    start: number;
    last: number;
    offset: number;
    max: number;
    ready: boolean;
};
export declare const SlideVerify: (props: HapticFeedbackProps & {
    /** 验证成功的反馈类型；默认light，优先于通用hapticFeedbackType。 */
    successHapticFeedbackType?: HapticFeedbackType;
    /** 验证失败的反馈类型；默认medium，取消手势不触发。 */
    failureHapticFeedbackType?: HapticFeedbackType;
    width?: number | string;
    height?: number | string;
    tolerance?: number;
    text?: ReactNode;
    successText?: ReactNode;
    disabled?: boolean;
    backgroundColor?: string;
    activeBackgroundColor?: string;
    icon?: string;
    successIcon?: string;
    iconSize?: number;
    successIconSize?: number;
    renderIcon?: ReactNode;
    renderSuccessIcon?: ReactNode;
    onSuccess?: () => void;
    onFail?: () => void;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<SlideVerifyRef>) => React.ReactElement | null;
