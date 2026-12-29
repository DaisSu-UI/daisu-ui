import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, TextProps, ViewProps, SVGProps, ImageProps, NodesRef } from '@lynx-js/types';
import type { ScrollViewProps, InputProps, TextAreaProps, ListProps, ListItemProps } from '@lynx-js/types';
import type { PartState } from "./state.jsx";
export type PartStyle = CSSProperties & {
    [key: `--${string}`]: string | number | undefined;
};
export type ViewPartProps = Omit<ViewProps, 'children' | 'style'> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: PartState;
};
export type TextPartProps = Omit<TextProps, 'children' | 'style'> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: PartState;
};
export type SvgPartProps = Omit<SVGProps, 'style'> & {
    style?: PartStyle;
    state?: PartState;
};
export type ImagePartProps = Omit<ImageProps, 'style'> & {
    style?: PartStyle;
    state?: PartState;
};
export type ScrollPartProps = Omit<ScrollViewProps, 'children' | 'style'> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: PartState;
};
export type InputPartProps = Omit<InputProps, 'style'> & {
    /** Web input mount value; native hosts use default-value. */
    value?: string;
    style?: PartStyle;
    state?: PartState;
};
export type TextareaPartProps = Omit<TextAreaProps, 'style'> & {
    /** Web textarea mount value; native hosts use default-value. */
    value?: string;
    style?: PartStyle;
    state?: PartState;
};
export type ListPartProps = Omit<ListProps, 'children' | 'style'> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: PartState;
};
export type ListItemPartProps = Omit<ListItemProps, 'children' | 'style'> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: PartState;
};
/** Structural parts add no class, dimensions, colors or animation. */
export declare function createViewPart(name: string): ((props: Omit<ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare function createTextPart(name: string): ((props: Omit<TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare function createSvgPart(name: string): ((props: Omit<SVGProps, "style"> & {
    style?: PartStyle;
    state?: PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare function createImagePart(name: string): ((props: Omit<ImageProps, "style"> & {
    style?: PartStyle;
    state?: PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare function createScrollPart(name: string): ((props: Omit<ScrollViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare function createInputPart(name: string): ((props: Omit<InputProps, "style"> & {
    /** Web input mount value; native hosts use default-value. */
    value?: string;
    style?: PartStyle;
    state?: PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare function createTextareaPart(name: string): ((props: Omit<TextAreaProps, "style"> & {
    /** Web textarea mount value; native hosts use default-value. */
    value?: string;
    style?: PartStyle;
    state?: PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare function createListPart(name: string): ((props: Omit<ListProps, "style" | "children"> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare function createListItemPart(name: string): ((props: Omit<ListItemProps, "style" | "children"> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
