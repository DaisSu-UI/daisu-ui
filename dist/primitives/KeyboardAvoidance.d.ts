import type { ComponentProps, ReactNode } from '@lynx-js/react';
import type { CSSProperties, NodesRef } from '@lynx-js/types';
import type { InputKeyboardAvoidance } from '../configContext.js';
import { keyboardOverlayLayout } from '../keyboardViewport.js';
import type { KeyboardScrollViewProps } from "../KeyboardScrollView.jsx";
export type KeyboardProviderRootProps = {
    children?: ReactNode;
};
/** Creates an independent keyboard scope; inherited by ConfigProvider and native portals. */
export declare function KeyboardProviderRoot({ children }: KeyboardProviderRootProps): import("@lynx-js/react").JSX.Element;
export type KeyboardScrollViewRootState = {
    avoidance: InputKeyboardAvoidance;
    inset: number;
    overlay: ReturnType<typeof keyboardOverlayLayout> | null;
    frameStyle: CSSProperties;
    scrollProps: Omit<ComponentProps<'scroll-view'>, 'style'> & {
        style?: CSSProperties;
    };
};
export type KeyboardScrollViewRootProps = KeyboardScrollViewProps & {
    render: (state: KeyboardScrollViewRootState) => ReactNode;
};
/** Input, Textarea and InputNumber share this viewport through ConfigProvider. */
export declare function KeyboardScrollViewRoot({ children, flexible, mode, bindscroll, style, render, ...props }: KeyboardScrollViewRootProps): ReactNode;
export declare const KeyboardScrollViewport: ((props: Omit<import("@lynx-js/types").ScrollViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const KeyboardScrollSpace: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const KeyboardScrollCovered: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
