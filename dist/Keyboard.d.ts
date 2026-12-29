import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { HapticFeedbackProps } from './haptics.js';
import type { CarKeyboardLang, KeyboardMode } from './keyboardModel.js';
export type { CarKeyboardLang, KeyboardMode } from './keyboardModel.js';
export type KeyboardProps = HapticFeedbackProps & {
    visible?: boolean;
    onVisibleChange?: (visible: boolean) => void;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    mode?: KeyboardMode;
    title?: ReactNode;
    extraKey?: string | readonly string[];
    maxlength?: number;
    /** 数字键盘允许的小数位数。配置为 0 时禁用小数点。 */
    precision?: number;
    showDeleteKey?: boolean;
    deleteText?: string;
    closeText?: string;
    closeButtonLoading?: boolean;
    randomKeyOrder?: boolean;
    carLang?: CarKeyboardLang;
    onCarLangChange?: (lang: CarKeyboardLang) => void;
    autoSwitchLang?: boolean;
    /** 弹层出入场时长，单位为毫秒。 */
    duration?: number;
    modal?: boolean;
    /** 蒙层后方的模糊半径（px），默认 0。 */
    backdropBlur?: number;
    hideOnClickOutside?: boolean;
    lockScroll?: boolean;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    zIndex?: number;
    rootPortal?: boolean;
    disabled?: boolean;
    onInput?: (key: string) => void;
    onDelete?: () => void;
    onClose?: () => void;
    className?: string;
    style?: CSSProperties;
};
export declare function Keyboard(props: KeyboardProps): import("@lynx-js/react").JSX.Element;
