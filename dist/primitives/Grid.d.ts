import type { ReactNode } from '@lynx-js/react';
import type { TouchEvent } from '@lynx-js/types';
export declare const GridContext: import("react").Context<GridContextValue | undefined>;
import type { GridProps, GridContextValue, GridItemProps } from "../Grid.jsx";
declare function useGridController({ column, border, gutter, square, clickable, bgColor, hoverClass, center, direction, reverse, iconSize, onNavigate, children, className, style, }: GridProps): {
    readonly className: string;
    readonly spacing: number;
    readonly square: boolean;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly setWidth: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly items: import("@lynx-js/react").JSX.Element[];
    readonly shared: {
        columns: number;
        count: number;
        spacing: number;
        column: number | undefined;
        border: boolean;
        square: boolean;
        clickable: boolean;
        bgColor: string | undefined;
        hoverClass: string;
        center: boolean;
        direction: "vertical" | "horizontal";
        reverse: boolean;
        iconSize: number;
        onNavigate: import("../Grid.jsx").GridNavigation | undefined;
        cellSize: number;
    };
};
export type GridRootState = NonNullable<ReturnType<typeof useGridController>>;
export type GridRootProps = GridProps & {
    render: (state: GridRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function GridRoot({ render, ...props }: GridRootProps): import("@lynx-js/react").JSX.Element | null;
declare function useGridItemController({ text, icon, iconColor, iconSize, renderIcon, children, isDot, value, max, type, badgeProps, ellipsis, url, linkType, onNavigate, onItemClick, className, textClassName, iconClassName, style, }: GridItemProps): {
    readonly grid: GridContextValue | undefined;
    readonly className: string;
    readonly columns: number;
    readonly spacing: number;
    readonly index: number;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly tap: (event: TouchEvent) => void;
    readonly text: ReactNode;
    readonly horizontal: boolean;
    readonly reverse: boolean | undefined;
    readonly press: {
        pressed: boolean;
        start: () => void;
        end: () => void;
        events: {
            bindmouseleave: () => void;
            'global-bindmouseup': (() => void) | undefined;
            bindtouchstart?: ((event: TouchEvent) => void) | undefined;
            catchtouchstart?: ((event: TouchEvent) => void) | undefined;
            "capture-bindtouchstart"?: ((event: TouchEvent) => void) | undefined;
            "capture-catchtouchstart"?: ((event: TouchEvent) => void) | undefined;
            bindtouchmove?: ((event: TouchEvent) => void) | undefined;
            catchtouchmove?: ((event: TouchEvent) => void) | undefined;
            "capture-bindtouchmove"?: ((event: TouchEvent) => void) | undefined;
            "capture-catchtouchmove"?: ((event: TouchEvent) => void) | undefined;
            bindtouchcancel?: ((event: TouchEvent) => void) | undefined;
            catchtouchcancel?: ((event: TouchEvent) => void) | undefined;
            "capture-bindtouchcancel"?: ((event: TouchEvent) => void) | undefined;
            "capture-catchtouchcancel"?: ((event: TouchEvent) => void) | undefined;
            bindtouchend?: ((event: TouchEvent) => void) | undefined;
            catchtouchend?: ((event: TouchEvent) => void) | undefined;
            "capture-bindtouchend"?: ((event: TouchEvent) => void) | undefined;
            "capture-catchtouchend"?: ((event: TouchEvent) => void) | undefined;
            bindmousedown?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            catchmousedown?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            "capture-bindmousedown"?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            "capture-catchmousedown"?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            bindmouseup?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            catchmouseup?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            "capture-bindmouseup"?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            "capture-catchmouseup"?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            bindmousemove?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            catchmousemove?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            "capture-bindmousemove"?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            "capture-catchmousemove"?: ((event: import("@lynx-js/types").MouseEvent) => void) | undefined;
            "main-thread:bindtouchstart"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:catchtouchstart"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:capture-bindtouchstart"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:capture-catchtouchstart"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:bindtouchmove"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:catchtouchmove"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:capture-bindtouchmove"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:capture-catchtouchmove"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:bindtouchcancel"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:catchtouchcancel"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:capture-bindtouchcancel"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:capture-catchtouchcancel"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:bindtouchend"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:catchtouchend"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:capture-bindtouchend"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:capture-catchtouchend"?: ((event: import("@lynx-js/types/main-thread").TouchEvent) => void) | undefined;
            "main-thread:bindmousedown"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
            "main-thread:catchmousedown"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
            "main-thread:capture-bindmousedown"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
            "main-thread:capture-catchmousedown"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
            "main-thread:bindmouseup"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
            "main-thread:catchmouseup"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
            "main-thread:capture-bindmouseup"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
            "main-thread:capture-catchmouseup"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
            "main-thread:bindmousemove"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
            "main-thread:catchmousemove"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
            "main-thread:capture-bindmousemove"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
            "main-thread:capture-catchmousemove"?: ((event: import("@lynx-js/types/main-thread").MouseEvent) => void) | undefined;
        };
    };
    readonly children: ReactNode;
    readonly hasIcon: boolean;
    readonly iconClassName: string;
    readonly badge: {
        type?: "primary" | "success" | "warning" | "alert" | "danger" | "info";
        max: number;
        isDot?: boolean;
        value?: string | number;
        top?: string | number;
        right?: string | number;
        hidden?: boolean;
        bgColor?: string;
        showZero?: boolean;
        shape?: "circle" | "square" | "bubble";
        border?: boolean;
        children?: ReactNode;
        className?: string;
        style?: import("@lynx-js/types").CSSProperties;
    };
    readonly renderIcon: ReactNode;
    readonly icon: string | undefined;
    readonly iconSize: number | undefined;
    readonly iconColor: string | undefined;
    readonly textClassName: string;
    readonly ellipsis: boolean;
};
export type GridItemRootState = NonNullable<ReturnType<typeof useGridItemController>>;
export type GridItemRootProps = GridItemProps & {
    render: (state: GridItemRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function GridItemRoot({ render, ...props }: GridItemRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const GridFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const GridItemFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const GridItemContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const GridItemIcon: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const GridItemText: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const GridItemLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const GridLineTop: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const GridLineRight: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
