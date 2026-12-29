import type { ReactNode } from '@lynx-js/react';
import type { CellProps, CellGroupProps } from "../Cell.jsx";
declare function useCellController({ title, description, value, placeholder, icon, clickable, arrow, arrowDirection, valueAlign, size, center, required, markerSide, vertical, titleWidth, ellipsis, border, last, className, children, onTap, }: CellProps): {
    readonly size: "large" | "medium";
    readonly interactive: boolean;
    readonly press: {
        pressed: boolean;
        start: () => void;
        end: () => void;
        events: {
            bindmouseleave: () => void;
            'global-bindmouseup': (() => void) | undefined;
            bindtouchstart?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            catchtouchstart?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            "capture-bindtouchstart"?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            "capture-catchtouchstart"?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            bindtouchmove?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            catchtouchmove?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            "capture-bindtouchmove"?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            "capture-catchtouchmove"?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            bindtouchcancel?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            catchtouchcancel?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            "capture-bindtouchcancel"?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            "capture-catchtouchcancel"?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            bindtouchend?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            catchtouchend?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            "capture-bindtouchend"?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
            "capture-catchtouchend"?: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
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
    readonly last: boolean;
    readonly center: boolean;
    readonly vertical: boolean;
    readonly className: string;
    readonly handleTap: () => void;
    readonly border: boolean | undefined;
    readonly titleWidth: string | undefined;
    readonly icon: ReactNode;
    readonly required: boolean;
    readonly markerSide: "after" | "before";
    readonly title: ReactNode;
    readonly description: string | undefined;
    readonly hasRight: boolean;
    readonly valueAlign: "left" | "center" | "right";
    readonly children: ReactNode;
    readonly value: string | undefined;
    readonly placeholder: string | undefined;
    readonly ellipsis: boolean;
    readonly arrow: boolean;
    readonly arrowDirection: "left" | "right" | "down" | "up";
};
export type CellRootState = NonNullable<ReturnType<typeof useCellController>>;
export type CellRootProps = CellProps & {
    render: (state: CellRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function CellRoot({ render, ...props }: CellRootProps): import("@lynx-js/react").JSX.Element | null;
declare function useCellGroupController({ title, value, border, insert, className, children, }: CellGroupProps): {
    readonly border: boolean;
    readonly insert: boolean;
    readonly className: string;
    readonly title: string | undefined;
    readonly value: string | undefined;
    readonly children: ReactNode;
};
export type CellGroupRootState = NonNullable<ReturnType<typeof useCellGroupController>>;
export type CellGroupRootProps = CellGroupProps & {
    render: (state: CellGroupRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function CellGroupRoot({ render, ...props }: CellGroupRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const CellFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellBorder: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellWrapper: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellMain: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellIcon: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellCopy: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellTitleRow: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellRequired: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellTitle: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellDescription: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellRight: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellValueWrap: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellValue: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellArrow: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellArrowMark: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellGroupFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellGroupTitle: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellGroupHeading: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellGroupValue: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellGroupTitleLine: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CellGroupBody: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
