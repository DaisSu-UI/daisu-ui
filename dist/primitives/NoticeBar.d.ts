import type { ReactNode } from '@lynx-js/react';
import type { Ref } from '@lynx-js/react';
export declare const colors: {
    warning: ("#f14646ff" | "#fb7c7cff")[];
    alert: ("#f57f00ff" | "#ffa94dff")[];
    danger: ("#f14646ff" | "#fb7c7cff")[];
    info: ("#f86100ff" | "#ff812eff")[];
};
import type { NoticeBarProps, NoticeBarRef } from "../NoticeBar.jsx";
declare function useNoticeBarController({ text, type, scrollable, delay, speed, closable, wrapable, direction, prefix, suffix, color, backgroundColor, children, onClose, onNext, onClick, className, style, }: NoticeBarProps, ref: Ref<NoticeBarRef>): {
    readonly type: "warning" | "alert" | "danger" | "info";
    readonly multiLine: boolean;
    readonly className: string;
    readonly foreground: string;
    readonly backgroundColor: string | undefined;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly prefix: ReactNode;
    readonly items: any[];
    readonly scrollable: boolean;
    readonly direction: "vertical" | "horizontal";
    readonly durationSpeed: number;
    readonly wait: number;
    readonly revision: number;
    readonly onNext: ((index: number) => void) | undefined;
    readonly onClick: ((event: import("../NoticeBar.jsx").NoticeBarClick) => void) | undefined;
    readonly children: ReactNode;
    readonly suffix: ReactNode;
    readonly closable: boolean;
    readonly close: () => void;
    readonly localeText: import("../locale.js").UiTranslate;
} | null;
export type NoticeBarRootState = NonNullable<ReturnType<typeof useNoticeBarController>>;
export type NoticeBarRootProps = NoticeBarProps & {
    render: (state: NoticeBarRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const NoticeBarRoot: (props: NoticeBarProps & {
    render: (state: NoticeBarRootState) => ReactNode;
} & import("react").RefAttributes<NoticeBarRef>) => React.ReactElement | null;
export declare const NoticeBarFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NoticeBarPrefix: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NoticeBarSuffix: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NoticeBarLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NoticeBarViewport: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NoticeBarContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
