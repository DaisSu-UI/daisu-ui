import type { ReactNode } from '@lynx-js/react';
import type { NavbarProps, NavbarCapsuleProps } from "../Navbar.jsx";
declare function useNavbarController({ title, variant, onBack, rightLabel, onRight, rightDisabled, rightContent, statusBarHeight, leftText, rightText, leftArrow, backButtonEffect, bordered, fixed, placeholder, zIndex, safeAreaInsetTop, leftDisabled, left, right, capsule, className, onLeftTap, onRightTap, }: NavbarProps): {
    readonly fixed: boolean;
    readonly placeholder: boolean;
    readonly height: number;
    readonly contentHeight: number;
    readonly standard: boolean;
    readonly bordered: boolean;
    readonly className: string;
    readonly topInset: number;
    readonly zIndex: number;
    readonly title: string | number | boolean | import("react").ReactElement<any, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | import("react").ReactPortal | null;
    readonly capsule: ReactNode;
    readonly leftDisabled: boolean;
    readonly handleLeft: () => void;
    readonly leftText: string;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly left: ReactNode;
    readonly leftArrow: boolean | undefined;
    readonly backButtonEffect: import("../buttonEffect.js").ButtonEffect;
    readonly rightNode: ReactNode;
    readonly label: string | undefined;
    readonly rightDisabled: boolean;
    readonly handleRight: () => void;
};
export type NavbarRootState = NonNullable<ReturnType<typeof useNavbarController>>;
export type NavbarRootProps = NavbarProps & {
    render: (state: NavbarRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function NavbarRoot({ render, ...props }: NavbarRootProps): import("@lynx-js/react").JSX.Element | null;
declare function useNavbarCapsuleController({ onBack, onBackHome, disabled, className, }: NavbarCapsuleProps): {
    readonly disabled: boolean;
    readonly className: string;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly handleNavbarCapsuleFrameTap: import("@lynx-js/types").EventHandler<import("@lynx-js/types").BaseTouchEvent<import("@lynx-js/types").Target>>;
    readonly handleNavbarCapsuleButtonTap: import("@lynx-js/types").EventHandler<import("@lynx-js/types").BaseTouchEvent<import("@lynx-js/types").Target>>;
    readonly handleNavbarCapsuleButtonTap2: import("@lynx-js/types").EventHandler<import("@lynx-js/types").BaseTouchEvent<import("@lynx-js/types").Target>>;
};
export type NavbarCapsuleRootState = NonNullable<ReturnType<typeof useNavbarCapsuleController>>;
export type NavbarCapsuleRootProps = NavbarCapsuleProps & {
    render: (state: NavbarCapsuleRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function NavbarCapsuleRoot({ render, ...props }: NavbarCapsuleRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const NavbarPlaceholder: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarTitle: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarTitleText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarCapsuleSlot: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarAction: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarBackCircle: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarRightButton: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarRightButtonLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarCapsuleFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarCapsuleButton: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NavbarCapsuleDivider: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
