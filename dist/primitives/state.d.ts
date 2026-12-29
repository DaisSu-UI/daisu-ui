import type { ReactNode } from '@lynx-js/react';
export type PartState = {
    disabled?: boolean;
    loading?: boolean;
    pressed?: boolean;
    checked?: boolean;
    open?: boolean;
    leaving?: boolean;
    invalid?: boolean;
    readonly?: boolean;
};
export declare function PartStateProvider({ state, children }: {
    state: PartState;
    children?: ReactNode;
}): import("@lynx-js/react").JSX.Element;
export declare function usePartClass(className?: string, state?: PartState): string;
/** Only actual boolean flags become variants; numeric indexes are never press state. */
export declare function controllerPartState(value: object): PartState;
