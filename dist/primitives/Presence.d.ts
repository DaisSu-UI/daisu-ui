import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type PresencePhase = 'hidden' | 'entering' | 'entered' | 'leaving';
export type PresenceTarget = Record<string, string | number | (string | number)[]>;
export type PresenceProps = {
    show: boolean;
    initial?: Record<string, string | number>;
    enter?: PresenceTarget;
    exit?: PresenceTarget;
    duration?: number | {
        enter: number;
        leave: number;
    };
    lazyRender?: boolean;
    destroy?: boolean;
    /** Keep the hidden content measurable, with interaction and accessibility disabled. */
    keepLayout?: boolean;
    interactiveDuringLeave?: boolean;
    className?: string | ((phase: PresencePhase) => string);
    style?: CSSProperties;
    children?: ReactNode;
    onTap?: () => void;
    tapMode?: 'bind' | 'catch';
    onBeforeEnter?: () => void;
    onEnter?: () => void;
    onAfterEnter?: () => void;
    onBeforeLeave?: () => void;
    onLeave?: () => void;
    onAfterLeave?: () => void;
};
/** Unstyled presence lifecycle. Only explicit enter/exit targets are animated, using full Motion. */
export declare function Presence({ show, initial, enter, exit, duration: durationProp, lazyRender, destroy, keepLayout, interactiveDuringLeave, className, style, children, onTap, tapMode, onBeforeEnter, onEnter, onAfterEnter, onBeforeLeave, onLeave, onAfterLeave, }: PresenceProps): import("@lynx-js/react").JSX.Element | null;
