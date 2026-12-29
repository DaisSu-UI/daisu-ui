import type { CascaderInput, CascaderOption } from '../cascaderModel.js';
import type { ReactNode, Ref } from '@lynx-js/react';
import type { CascaderProps, CascaderSelection, CascaderRef } from "../Cascader.jsx";
declare function useCascaderController({ value, options, visible, onVisibleChange, title, placeholder, checkStrictly, multiple, selectedPaths, onConfirmMultiple, confirmText, lazyLoad, valueKey, textKey, childrenKey, tipKey, isLeafKey, beforeConfirm, onChange, onConfirm, onClose, onCancel, onOpen, onLoadError, disabled: disabledProp, loading, loadingColor, lineTheme, lineWidth, lineHeight, closeOnClickModal, rootPortal, safeAreaInsetBottom, safeAreaBottom, zIndex, className, style, enableHapticFeedback, hapticFeedbackType, }: CascaderProps, ref: Ref<CascaderRef>): {
    readonly show: boolean;
    readonly cancel: () => void;
    readonly title: string;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly checkStrictly: boolean;
    readonly multiple: boolean;
    readonly draftPaths: readonly (readonly CascaderOption[])[];
    readonly canExpand: (option: CascaderOption) => boolean;
    readonly canCheck: (option: CascaderOption) => boolean;
    readonly isChecked: (option: CascaderOption, index: number) => boolean;
    readonly toggle: (option: CascaderOption, index: number) => void;
    readonly remove: (path: readonly CascaderOption[]) => void;
    readonly confirmMultiple: () => void;
    readonly failed: {
        option: CascaderOption | null;
        index: number;
    } | undefined;
    readonly retry: () => void;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly closeOnClickModal: boolean;
    readonly rootPortal: boolean;
    readonly safeAreaInsetBottom: boolean;
    readonly safeAreaBottom: number;
    readonly zIndex: number;
    readonly path: CascaderOption[];
    readonly disabled: boolean;
    readonly confirm: (next?: CascaderOption[], userSelection?: boolean) => Promise<void>;
    readonly confirmText: string;
    readonly busy: boolean;
    readonly tab: number;
    readonly fetching: boolean;
    readonly setTab: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly lineTheme: import("../Tabs.jsx").TabsLineTheme | undefined;
    readonly lineWidth: string | number | undefined;
    readonly lineHeight: string | number | undefined;
    readonly levels: readonly (readonly CascaderOption[])[];
    readonly placeholder: string;
    readonly loading: boolean;
    readonly choose: (option: CascaderOption, index: number) => Promise<void>;
    readonly loadingColor: string;
};
export type CascaderRootState = NonNullable<ReturnType<typeof useCascaderController>>;
export type CascaderRootProps = CascaderProps & {
    render: (state: CascaderRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const CascaderRoot: (props: import("../haptics.js").HapticFeedbackProps & import("../cascaderModel.js").CascaderFields & {
    value?: import("../cascaderModel.js").CascaderValue;
    options?: readonly CascaderInput[];
    visible?: boolean;
    onVisibleChange?: (visible: boolean) => void;
    title?: string;
    placeholder?: string;
    checkStrictly?: boolean;
    multiple?: boolean;
    selectedPaths?: readonly (readonly CascaderOption[])[];
    onConfirmMultiple?: (paths: readonly (readonly CascaderOption[])[]) => void;
    confirmText?: string;
    lazyLoad?: import("../Cascader.jsx").CascaderLazyLoad;
    beforeConfirm?: (value: import("../cascaderModel.js").CascaderScalar, options: CascaderOption[]) => boolean | Promise<boolean>;
    onChange?: (event: CascaderSelection) => void;
    onConfirm?: (event: CascaderSelection) => void;
    onClose?: () => void;
    onAfterLeave?: () => void;
    onCancel?: () => void;
    onOpen?: () => void;
    onLoadError?: (error: unknown) => void;
    disabled?: boolean;
    loading?: boolean;
    loadingColor?: string;
    lineTheme?: import("../Tabs.jsx").TabsLineTheme;
    lineWidth?: number | string;
    lineHeight?: number | string;
    listClassName?: string;
    optionDivider?: boolean;
    renderSheet?: (sheet: import("../Cascader.jsx").CascaderSheet) => ReactNode;
    closeOnClickModal?: boolean;
    backdropBlur?: number;
    rootPortal?: boolean;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    zIndex?: number;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
} & {
    render: (state: CascaderRootState) => ReactNode;
} & import("react").RefAttributes<CascaderRef>) => React.ReactElement | null;
export declare const empty: readonly CascaderInput[];
export declare const CascaderConfirm: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CascaderContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CascaderScroll: ((props: Omit<import("@lynx-js/types").ScrollViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CascaderOptionPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CascaderOptionContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CascaderOptionLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CascaderTip: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CascaderLoading: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
