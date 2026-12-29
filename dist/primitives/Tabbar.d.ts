import type { ReactNode } from '@lynx-js/react';
import type { TabbarValue } from '../tabbarModel.js';
import type { TabbarProps } from "../Tabbar.jsx";
declare function useTabbarController({ items, value, defaultValue, onChange, beforeChange, fixed, placeholder, bordered, safeAreaInsetBottom, bottomSafeAreaHeight, shape, activeColor, inactiveColor, zIndex, className, enableHapticFeedback, hapticFeedbackType, }: TabbarProps): {
    readonly shape: "round" | "default";
    readonly contentHeight: number;
    readonly floatingWidth: 168 | 184 | 248 | 272 | 328 | 360;
    readonly bordered: boolean;
    readonly fixed: boolean;
    readonly className: string;
    readonly safe: number;
    readonly zIndex: number;
    readonly items: readonly import("../Tabbar.jsx").TabbarItem[];
    readonly selected: TabbarValue;
    readonly activeColor: string | undefined;
    readonly inactiveColor: string | undefined;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly change: (next: TabbarValue) => void;
    readonly placeholder: boolean;
};
export type TabbarRootState = NonNullable<ReturnType<typeof useTabbarController>>;
export type TabbarRootProps = TabbarProps & {
    render: (state: TabbarRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function TabbarRoot({ render, ...props }: TabbarRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const TabbarFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabbarItemPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabbarItemBody: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabbarItemTitle: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabbarPlaceholder: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
