import type { ReactNode } from '@lynx-js/react';
import type { AvatarGroupProps, AvatarGroupItem } from "../Avatar.jsx";
declare function useAvatarGroupController({ items, maxCount, cascading, size, shape, collapseAvatar, vertical, className, style, }: AvatarGroupProps): {
    readonly vertical: boolean;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly visible: AvatarGroupItem[];
    readonly count: number;
    readonly size: import("../avatarModel.js").AvatarSize;
    readonly shape: "round" | "square";
    readonly metrics: {
        dimension: string;
        font: string;
        line: string;
        overlap: string;
    };
    readonly cascading: "left-up" | "right-up";
};
export type AvatarGroupRootState = NonNullable<ReturnType<typeof useAvatarGroupController>>;
export type AvatarGroupRootProps = AvatarGroupProps & {
    render: (state: AvatarGroupRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function AvatarGroupRoot({ render, ...props }: AvatarGroupRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const AvatarImagePart: ((props: Omit<import("@lynx-js/types").ImageProps, "style"> & {
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const AvatarText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const AvatarIcon: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const AvatarFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const AvatarGroupFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
import type { AvatarProps } from "../Avatar.jsx";
declare function useAvatarController({ src, text, icon, size, shape, bgColor, color, alt, mode, onTap, onError, children, className, style, }: AvatarProps): {
    readonly alt: string;
    readonly text: string;
    readonly metrics: {
        dimension: string;
        font: string;
        line: string;
        overlap: string;
    };
    readonly foreground: string | undefined;
    readonly icon: string;
    readonly shape: "round" | "square";
    readonly className: string;
    readonly bgColor: string | undefined;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly onTap: (() => void) | undefined;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly children: ReactNode;
    readonly src: string;
    readonly mode: "center" | "scaleToFill" | "aspectFit" | "aspectFill";
    readonly onError: ((event: import("@lynx-js/types").BaseEvent<"error", import("@lynx-js/types").ImageErrorEvent>) => void) | undefined;
};
export type AvatarRootState = NonNullable<ReturnType<typeof useAvatarController>>;
export type AvatarRootProps = AvatarProps & {
    render: (state: AvatarRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function AvatarRoot({ render, ...props }: AvatarRootProps): import("@lynx-js/react").JSX.Element | null;
export {};
