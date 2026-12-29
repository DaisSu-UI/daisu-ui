import type { HapticFeedbackProps } from './haptics.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type ChoiceValue = string | number | boolean;
export type ChoiceType = 'circle' | 'square' | 'dot' | 'button';
export type ChoiceStyle = HapticFeedbackProps & {
    type?: ChoiceType;
    checkedColor?: string;
    uncheckedColor?: string;
    disabled?: boolean | null;
    readonly?: boolean | null;
    placement?: 'left' | 'right';
    direction?: 'horizontal' | 'vertical';
    size?: 'large';
    maxWidth?: string;
    labelClassName?: string;
    className?: string;
    style?: CSSProperties;
    renderIcon?: (state: {
        isChecked: boolean;
    }) => ReactNode;
    children?: ReactNode;
};
export declare function choiceDefaults(props?: ChoiceStyle): ChoiceStyle;
export declare function Choice({ checked, indeterminate, type, disabled, readonly, placement, direction, checkedColor, uncheckedColor, size, maxWidth, labelClassName, className, style, renderIcon, children, onTap }: ChoiceStyle & {
    checked: boolean;
    indeterminate?: boolean;
    onTap: () => void;
}): import("@lynx-js/react").JSX.Element;
