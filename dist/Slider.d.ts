import type { SliderValue } from './sliderModel.js';
import type { GlassEffectProps } from './buttonEffect.js';
import type { HapticFeedbackProps } from './haptics.js';
export type SliderProps = GlassEffectProps & HapticFeedbackProps & {
    value?: SliderValue;
    defaultValue?: SliderValue;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    vertical?: boolean;
    height?: number;
    theme?: 'default' | 'capsule';
    showExtremes?: boolean;
    showValue?: boolean;
    marks?: readonly number[] | Readonly<Record<number, string>>;
    className?: string;
    accessibilityLabel?: string;
    onChange?: (value: SliderValue) => void;
    onChangeEnd?: (value: SliderValue) => void;
};
export type PointerPoint = {
    x?: number;
    y?: number;
    clientX?: number;
    clientY?: number;
    pageX?: number;
    pageY?: number;
};
export type PointerEvent = PointerPoint & {
    detail?: PointerPoint;
    touches?: PointerPoint[];
    changedTouches?: PointerPoint[];
    target?: {
        dataset?: Record<string, unknown>;
    };
};
export type TrackRect = {
    left: number;
    top: number;
    width: number;
    height: number;
};
/** Shared Lynx slider. Values use the public min/max scale; range thumbs never cross. */
export declare function Slider(props: SliderProps): import("@lynx-js/react").JSX.Element;
