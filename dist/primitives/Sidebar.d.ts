import type { ReactNode } from '@lynx-js/react';
import type { SidebarProps, SidebarItem } from "../Sidebar.jsx";
declare function useSidebarController({ items, value, defaultValue, beforeChange, onChange, className, style, enableHapticFeedback, hapticFeedbackType, }: SidebarProps): {
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly items: readonly SidebarItem[];
    readonly activeIndex: number;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly handleSidebarItemPartTap: (item: SidebarItem) => NonNullable<Parameters<typeof SidebarItemPart>[0]["bindtap"]>;
};
export type SidebarRootState = NonNullable<ReturnType<typeof useSidebarController>>;
export type SidebarRootProps = SidebarProps & {
    render: (state: SidebarRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function SidebarRoot({ render, ...props }: SidebarRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const SidebarFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SidebarItemPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SidebarIndicator: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SidebarIcon: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SidebarLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
