import type { NodesRef } from '@lynx-js/types';
import type { ChoiceValue } from "../choice.jsx";
import type { ReactNode, Ref } from '@lynx-js/react';
import type { SelectPickerProps, SelectPickerRef } from "../SelectPicker.jsx";
declare function useSelectPickerController({ value, visible, onVisibleChange, columns, type, title, min, max, disabled: disabledProp, loading, filterable, filterPlaceholder, confirmButtonText, showConfirm, valueKey, labelKey, checkedColor, selectSize, loadingColor, beforeConfirm, onChange, onConfirm, onCancel, onClose, onOpen, closeOnClickModal, scrollIntoView, rootPortal, zIndex, safeAreaInsetBottom, safeAreaBottom, className, style, contentClassName, enableHapticFeedback, hapticFeedbackType, }: SelectPickerProps, ref: Ref<SelectPickerRef>): {
    readonly query: string;
    readonly show: boolean;
    readonly cancel: () => void;
    readonly reveal: () => void;
    readonly title: string;
    readonly closeOnClickModal: boolean;
    readonly rootPortal: boolean;
    readonly zIndex: number;
    readonly safeAreaInsetBottom: boolean;
    readonly safeAreaBottom: number;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly filterable: boolean;
    readonly setQuery: import("react").Dispatch<import("react").SetStateAction<string>>;
    readonly offset: import("react").MutableRefObject<number>;
    readonly scroll: import("react").RefObject<NodesRef>;
    readonly filterPlaceholder: string;
    readonly loading: boolean;
    readonly busy: boolean;
    readonly contentClassName: string;
    readonly type: "checkbox" | "radio";
    readonly draft: ChoiceValue | ChoiceValue[];
    readonly min: number;
    readonly max: number;
    readonly disabled: boolean;
    readonly update: (next: ChoiceValue | ChoiceValue[]) => void;
    readonly selectSize: "large" | undefined;
    readonly checkedColor: string | undefined;
    readonly items: {
        value: ChoiceValue;
        label: string;
        disabled: boolean;
    }[];
    readonly localeText: import("../locale.js").UiTranslate;
    readonly loadingColor: string;
    readonly showConfirm: boolean;
    readonly confirmButtonText: string;
    readonly confirm: (next?: ChoiceValue | ChoiceValue[], userSelection?: boolean) => Promise<void>;
};
export type SelectPickerRootState = NonNullable<ReturnType<typeof useSelectPickerController>>;
export type SelectPickerRootProps = SelectPickerProps & {
    render: (state: SelectPickerRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const SelectPickerRoot: (props: import("../haptics.js").HapticFeedbackProps & {
    value?: import("../SelectPicker.jsx").SelectPickerValue;
    onChange?: (event: {
        value: ChoiceValue | ChoiceValue[];
    }) => void;
    visible?: boolean;
    onVisibleChange?: (visible: boolean) => void;
    columns: readonly (import("../SelectPicker.jsx").SelectPickerOption | Readonly<Record<string, unknown>>)[];
    type?: "checkbox" | "radio";
    title?: string;
    min?: number;
    max?: number;
    disabled?: boolean;
    loading?: boolean;
    filterable?: boolean;
    filterPlaceholder?: string;
    confirmButtonText?: string;
    showConfirm?: boolean;
    valueKey?: string;
    labelKey?: string;
    checkedColor?: string;
    selectSize?: "large";
    loadingColor?: string;
    beforeConfirm?: (value: ChoiceValue | ChoiceValue[]) => boolean | Promise<boolean>;
    onConfirm?: (event: {
        value: ChoiceValue | ChoiceValue[];
        selectedItems: import("../SelectPicker.jsx").SelectPickerOption[];
    }) => void;
    onCancel?: () => void;
    onClose?: () => void;
    onOpen?: () => void;
    closeOnClickModal?: boolean;
    backdropBlur?: number;
    scrollIntoView?: boolean;
    rootPortal?: boolean;
    zIndex?: number;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
    contentClassName?: string;
} & {
    render: (state: SelectPickerRootState) => ReactNode;
} & import("react").RefAttributes<SelectPickerRef>) => React.ReactElement | null;
export declare const SelectPickerLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SelectPickerTextActive: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SelectPickerContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SelectPickerScroll: ((props: Omit<import("@lynx-js/types").ScrollViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PickerEmpty: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SelectPickerLoading: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SelectPickerFooter: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SelectPickerFooterLine: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
