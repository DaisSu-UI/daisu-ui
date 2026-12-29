import type { PresenceProps } from "./primitives/Presence.jsx";
export type TransitionName = 'fade' | 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right' | 'zoom-in' | 'zoom-out';
export type TransitionProps = Omit<PresenceProps, 'className'> & {
    name?: TransitionName | readonly TransitionName[];
    className?: string;
};
/** Visual presets over the full-Motion Presence lifecycle. Custom motion uses initial/enter/exit. */
export declare function transitionTargets(name: TransitionName | readonly TransitionName[]): {
    initial: {
        transform?: string | undefined;
        opacity?: number | undefined;
    };
    enter: {
        transform?: string | undefined;
        opacity?: number | undefined;
    };
    exit: {
        transform?: string | undefined;
        opacity?: number | undefined;
    };
};
export declare function Transition({ name, className, style, initial, enter, exit, ...props }: TransitionProps): import("@lynx-js/react").JSX.Element;
