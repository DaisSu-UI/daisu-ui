import type { ReactNode } from '@lynx-js/react';
import type { ActionSheetProps, ActionSheetPanel, ActionSheetAction } from "../ActionSheet.jsx";
declare function useActionSheetController({ actions, panels, title, cancelText, closeOnClickAction, onClose, onCancel, onSelect, children, renderClose, titleClassName, className, style, duration: durationProp, safeAreaInsetBottom, onChange, show, enableHapticFeedback, hapticFeedbackType, ...popup }: ActionSheetProps): {
    readonly popup: {
        effect?: import("../buttonEffect.js").ButtonEffect | undefined;
        glass?: import("../buttonEffect.js").ButtonGlassOptions | undefined;
        zIndex?: number | undefined;
        safeAreaBottom?: number | undefined;
        rootPortal?: boolean | undefined;
        lazyRender?: boolean | undefined;
        onEnter?: (() => void) | undefined;
        onAfterEnter?: (() => void) | undefined;
        onLeave?: (() => void) | undefined;
        onAfterLeave?: (() => void) | undefined;
        backdropBlur?: number | undefined;
        onClickModal?: (() => void) | undefined;
        closeOnClickModal?: boolean | undefined;
        closeButtonEffect?: import("../buttonEffect.js").ButtonEffect | undefined;
        closeButtonGlass?: import("../buttonEffect.js").ButtonGlassOptions | undefined;
        closeIconColor?: string | undefined;
    };
    readonly show: boolean;
    readonly duration: number;
    readonly close: () => void;
    readonly safeAreaInsetBottom: boolean;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly title: string | undefined;
    readonly titleClassName: string;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly renderClose: ((close: () => void) => ReactNode) | undefined;
    readonly children: ReactNode;
    readonly panels: readonly ActionSheetPanel[] | readonly (readonly ActionSheetPanel[])[];
    readonly rows: readonly (readonly ActionSheetPanel[])[];
    readonly actions: readonly ActionSheetAction[];
    readonly cancelText: string | undefined;
    readonly handleActionSheetPanelPartTap: (item: ActionSheetPanel, rowIndex: number, colIndex: number) => NonNullable<Parameters<typeof ActionSheetPanelPart>[0]["bindtap"]>;
    readonly handleActionSheetActionPartTap: (item: ActionSheetAction, index: number) => NonNullable<Parameters<typeof ActionSheetActionPart>[0]["bindtap"]>;
    readonly handleActionSheetCancelTap: import("@lynx-js/types").EventHandler<import("@lynx-js/types").BaseTouchEvent<import("@lynx-js/types").Target>>;
};
export type ActionSheetRootState = NonNullable<ReturnType<typeof useActionSheetController>>;
export type ActionSheetRootProps = ActionSheetProps & {
    render: (state: ActionSheetRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function ActionSheetRoot({ render, ...props }: ActionSheetRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const ActionSheetHeader: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetTitle: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetPanels: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetPanelRow: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetPanelPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetPanelIcon: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetPanelImage: ((props: Omit<import("@lynx-js/types").ImageProps, "style"> & {
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetPanelTitle: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetActionPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetLine: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetName: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetDescription: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetCancelWrap: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetCancel: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ActionSheetPanelScroll: ((props: Omit<import("@lynx-js/types").ScrollViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
