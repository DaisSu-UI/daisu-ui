import type { ReactNode } from '@lynx-js/react';
import type { TextMode } from './textModel.js';
import { designTypography } from './designTokens.js';
/** Phone roles; Caption_S=8 is an explicit project extension. */
export type TextTypography = keyof typeof designTypography;
export type TextProps = {
    text: string | number;
    typography?: TextTypography;
    type?: 'primary' | 'error' | 'warning' | 'alert' | 'success' | 'default';
    mode?: TextMode;
    format?: boolean;
    color?: string;
    size?: string | number;
    bold?: boolean;
    lines?: number;
    /** Enable text selection and copying. @default false */
    selectable?: boolean;
    lineHeight?: string | number;
    decoration?: 'none' | 'underline' | 'line-through';
    prefix?: ReactNode;
    suffix?: ReactNode;
    className?: string;
    onTap?: () => void;
};
export declare function Text({ text, typography, type, mode, format, color, size, bold, lines, selectable, lineHeight, decoration, prefix, suffix, className, onTap, }: TextProps): import("@lynx-js/react").JSX.Element;
