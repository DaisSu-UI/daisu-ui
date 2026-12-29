import type { ReactNode } from '@lynx-js/react';
export declare const PopupParentContext: import("react").Context<number | undefined>;
/** One stack per native portal host; opening a layer never lowers an existing layer. */
export declare function PopupStackProvider({ children }: {
    children?: ReactNode;
}): import("@lynx-js/react").JSX.Element;
export declare function usePopupLayer(show: boolean, minimum: number): {
    layer: number;
    nested: boolean;
    release: () => void;
};
