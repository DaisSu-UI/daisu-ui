import type { ReactNode } from '@lynx-js/react';
import type { LayoutChangeEvent } from '@lynx-js/types';
import type { CollapseProps, CollapseItemData } from "../Collapse.jsx";
declare function useCollapseController({ items, value, defaultValue, accordion, className, onChange, }: CollapseProps): {
    readonly className: string;
    readonly items: CollapseItemData[];
    readonly expanded: string[];
    readonly toggle: (item: CollapseItemData) => Promise<void>;
};
export type CollapseRootState = NonNullable<ReturnType<typeof useCollapseController>>;
export type CollapseRootProps = CollapseProps & {
    render: (state: CollapseRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function CollapseRoot({ render, ...props }: CollapseRootProps): import("@lynx-js/react").JSX.Element | null;
import type { CollapseItemProps } from "../Collapse.jsx";
declare function useCollapseItemController({ title, content, icon, expanded, disabled, last, onToggle, }: CollapseItemProps): {
    readonly expanded: boolean;
    readonly disabled: boolean;
    readonly last: boolean;
    readonly toggle: () => void;
    readonly icon: ReactNode;
    readonly title: string;
    readonly contentHeight: number | undefined;
    readonly measureContent: (event: LayoutChangeEvent) => void;
    readonly content: ReactNode;
};
export type CollapseItemRootState = NonNullable<ReturnType<typeof useCollapseItemController>>;
export type CollapseItemRootProps = CollapseItemProps & {
    render: (state: CollapseItemRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function CollapseItemRoot({ render, ...props }: CollapseItemRootProps): import("@lynx-js/react").JSX.Element | null;
import type { CollapseViewMoreProps } from "../Collapse.jsx";
declare function useCollapseViewMoreController({ text, value, defaultValue, lineCount, onChange, }: CollapseViewMoreProps): {
    readonly expanded: boolean;
    readonly lineCount: number;
    readonly text: string;
    readonly toggle: () => void;
    readonly localeText: import("../locale.js").UiTranslate;
};
export type CollapseViewMoreRootState = NonNullable<ReturnType<typeof useCollapseViewMoreController>>;
export type CollapseViewMoreRootProps = CollapseViewMoreProps & {
    render: (state: CollapseViewMoreRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function CollapseViewMoreRoot({ render, ...props }: CollapseViewMoreRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const CollapseItemFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CollapseHeader: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CollapseIcon: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CollapseIconView: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CollapseTitle: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CollapseChevron: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CollapseRegion: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CollapseBody: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CollapseFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CollapseViewMoreFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CollapseViewMoreText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CollapseViewMoreAction: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
