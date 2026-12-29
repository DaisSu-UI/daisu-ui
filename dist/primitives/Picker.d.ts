import type { ReactNode } from '@lynx-js/react';
import type { PickerViewRef } from "../PickerView.jsx";
import type { PickerValue } from '../pickerModel.js';
import type { Ref } from '@lynx-js/react';
import type { PickerProps, PickerRef } from "../Picker.jsx";
declare function usePickerController({ visible, onVisibleChange, title, confirmButtonText, cancelButtonText, beforeConfirm, onConfirm, onCancel, onClose, onOpen, closeOnClickModal, safeAreaInsetBottom, viewClassName, zIndex, rootPortal, safeAreaBottom, ...props }: PickerProps, ref: Ref<PickerRef>): {
    readonly show: boolean;
    readonly cancel: () => void;
    readonly closeOnClickModal: boolean;
    readonly zIndex: number;
    readonly rootPortal: boolean;
    readonly safeAreaInsetBottom: boolean;
    readonly safeAreaBottom: number;
    readonly cancelButtonText: string;
    readonly title: string | number | boolean | import("react").ReactElement<any, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | import("react").ReactPortal | null;
    readonly confirmButtonText: string;
    readonly confirm: () => Promise<void>;
    readonly busy: boolean;
    readonly props: {
        valueKey?: string;
        labelKey?: string;
        childrenKey?: string;
        enableHapticFeedback?: boolean;
        hapticFeedbackType?: import("../haptics.js").HapticFeedbackType;
        value?: readonly PickerValue[];
        columns: import("../pickerModel.js").PickerColumns;
        cascade?: boolean;
        itemHeight?: number;
        visibleItemCount?: number;
        immediateChange?: boolean;
        disabled?: boolean;
        loading?: boolean;
        onChange?: (event: import("../pickerModel.js").PickerChange) => void;
        onPickStart?: () => void;
        onPickEnd?: () => void;
        className?: string;
        style?: import("@lynx-js/types").CSSProperties;
        backdropBlur?: number;
    };
    readonly view: import("react").RefObject<PickerViewRef>;
    readonly viewClassName: string | undefined;
    readonly draft: PickerValue[];
    readonly disabled: boolean;
    readonly setDraft: import("react").Dispatch<import("react").SetStateAction<PickerValue[]>>;
};
export type PickerRootState = NonNullable<ReturnType<typeof usePickerController>>;
export type PickerRootProps = PickerProps & {
    render: (state: PickerRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const PickerRoot: (props: import("../pickerModel.js").PickerFieldNames & import("../haptics.js").HapticFeedbackProps & {
    value?: readonly PickerValue[];
    columns: import("../pickerModel.js").PickerColumns;
    cascade?: boolean;
    itemHeight?: number;
    visibleItemCount?: number;
    immediateChange?: boolean;
    disabled?: boolean;
    loading?: boolean;
    onChange?: (event: import("../pickerModel.js").PickerChange) => void;
    onPickStart?: () => void;
    onPickEnd?: () => void;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
} & {
    visible?: boolean;
    onVisibleChange?: (visible: boolean) => void;
    title?: ReactNode;
    confirmButtonText?: string;
    cancelButtonText?: string;
    beforeConfirm?: (value: PickerValue[]) => boolean | Promise<boolean>;
    onConfirm?: (event: import("../pickerModel.js").PickerChange) => void;
    onCancel?: () => void;
    onClose?: () => void;
    onOpen?: () => void;
    closeOnClickModal?: boolean;
    backdropBlur?: number;
    safeAreaInsetBottom?: boolean;
    viewClassName?: string;
    zIndex?: number;
    rootPortal?: boolean;
    safeAreaBottom?: number;
} & {
    render: (state: PickerRootState) => ReactNode;
} & import("react").RefAttributes<PickerRef>) => React.ReactElement | null;
export declare const PickerToolbar: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PickerCancel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PickerTitle: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PickerConfirm: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
