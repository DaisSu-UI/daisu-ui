import type { HapticFeedbackProps } from './haptics.js';
import type { CSSProperties } from '@lynx-js/types';
import type { IconName } from './icons/paths.js';
export type RateProps = HapticFeedbackProps & {
    value?: number | null;
    defaultValue?: number;
    onChange?: (event: {
        value: number;
    }) => void;
    num?: number;
    readonly?: boolean;
    disabled?: boolean;
    size?: number | string;
    space?: number | string;
    color?: string;
    activeColor?: string | readonly string[];
    disabledColor?: string;
    icon?: IconName;
    activeIcon?: IconName;
    allowHalf?: boolean;
    clearable?: boolean;
    block?: boolean;
    className?: string;
    style?: CSSProperties;
};
export declare function Rate(props: RateProps): import("@lynx-js/react").JSX.Element;
