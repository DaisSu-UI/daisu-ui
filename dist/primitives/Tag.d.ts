import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export declare const palette: {
    readonly default: "var(--cso-ui-font-secondary)";
    readonly primary: "var(--cso-ui-primary)";
    readonly danger: "var(--cso-ui-danger)";
    readonly warning: "var(--cso-ui-warning)";
    readonly alert: "var(--cso-ui-alert)";
    readonly success: "var(--cso-ui-success)";
    readonly volcano: "#fd5c1c";
    readonly lightblue: "#1cb2fd";
    readonly cyan: "#22b8cf";
    readonly pink: "#ff357c";
    readonly purple: "#8059f3";
};
import type { TagProps } from "../Tag.jsx";
declare function useTagController({ type, tone, size: sizeProp, variant, plain, label, children, icon, iconSlot, add, color, bgColor, round: roundProp, mark, closable, dynamic, onTap, onClose, onConfirm, className, style, }: TagProps): {
    readonly glyphSize: 14 | 12 | 11;
    readonly glyphColor: string;
    readonly color: string | undefined;
    readonly effectiveType: import("../Tag.jsx").TagType;
    readonly effectiveVariant: import("../Tag.jsx").TagVariant;
    readonly size: import("../Tag.jsx").TagSize;
    readonly round: boolean;
    readonly mark: boolean;
    readonly dynamic: boolean;
    readonly editing: boolean;
    readonly className: string;
    readonly rootStyle: CSSProperties;
    readonly tap: () => void;
    readonly onTap: (() => void) | undefined;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly content: string | number | boolean | import("react").ReactElement<any, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode>;
    readonly outlined: boolean;
    readonly bgColor: string | undefined;
    readonly finish: (value?: string) => void;
    readonly add: ReactNode;
    readonly foreground: CSSProperties;
    readonly iconSlot: ReactNode;
    readonly icon: string;
    readonly closable: boolean;
    readonly onClose: (() => void) | undefined;
};
export type TagRootState = NonNullable<ReturnType<typeof useTagController>>;
export type TagRootProps = TagProps & {
    render: (state: TagRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function TagRoot({ render, ...props }: TagRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const TagInput: ((props: Omit<import("@lynx-js/types").InputProps, "style"> & {
    value?: string;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TagGlyph: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TagFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TagBorder: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TagContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TagLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TagIcon: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TagClose: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
