import type { HapticFeedbackProps } from './haptics.js';
import type { ReactNode } from '@lynx-js/react';
import type { SegmentedInput, SegmentedOption, SegmentedValue } from './segmentedModel.js';
import type { GlassEffectProps } from './buttonEffect.js';
export type SegmentedProps<T = unknown> = HapticFeedbackProps & GlassEffectProps & {
    options?: readonly SegmentedInput<T>[];
    value?: SegmentedValue;
    defaultValue?: SegmentedValue;
    onChange?: (option: SegmentedOption<T>) => void;
    onClick?: (option: SegmentedOption<T>) => void;
    disabled?: boolean;
    theme?: 'card' | 'outline';
    renderLabel?: (state: {
        option: SegmentedOption<T>;
        active: boolean;
        disabled: boolean;
    }) => ReactNode;
    className?: string;
};
export declare function Segmented<T = unknown>(props: SegmentedProps<T>): import("@lynx-js/react").JSX.Element;
