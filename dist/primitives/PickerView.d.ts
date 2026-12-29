import type { PickerColumns, PickerValue } from '../pickerModel.js';
import type { ReactNode, Ref } from '@lynx-js/react';
import type { PickerViewProps, ColumnRef, PickerViewRef } from "../PickerView.jsx";
declare function usePickerViewController({ value, columns, cascade, itemHeight, visibleItemCount, valueKey, labelKey, childrenKey, immediateChange, disabled: disabledProp, loading, onChange, onPickStart, onPickEnd, className, style, }: PickerViewProps, ref: Ref<PickerViewRef>): {
    readonly className: string;
    readonly row: number;
    readonly count: number;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly padding: number;
    readonly data: readonly (readonly import("../pickerModel.js").PickerOption[])[];
    readonly columnRefs: import("react").MutableRefObject<(ColumnRef | null)[]>;
    readonly selection: import("../pickerModel.js").PickerChange;
    readonly disabled: boolean;
    readonly loading: boolean;
    readonly immediateChange: boolean;
    readonly onPickStart: (() => void) | undefined;
    readonly onPickEnd: (() => void) | undefined;
    readonly cascade: boolean;
    readonly model: {
        columns: PickerColumns;
        value: readonly PickerValue[];
        cascade: boolean;
        valueKey: string | undefined;
        labelKey: string | undefined;
        childrenKey: string | undefined;
    };
    readonly value: readonly PickerValue[] | undefined;
    readonly setInner: import("react").Dispatch<import("react").SetStateAction<PickerValue[]>>;
    readonly onChange: ((event: import("../pickerModel.js").PickerChange) => void) | undefined;
};
export type PickerViewRootState = NonNullable<ReturnType<typeof usePickerViewController>>;
export type PickerViewRootProps = PickerViewProps & {
    render: (state: PickerViewRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const PickerViewRoot: (props: import("../pickerModel.js").PickerFieldNames & import("../haptics.js").HapticFeedbackProps & {
    value?: readonly PickerValue[];
    columns: PickerColumns;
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
    render: (state: PickerViewRootState) => ReactNode;
} & import("react").RefAttributes<PickerViewRef>) => React.ReactElement | null;
export declare const PickerColumn: ((props: Omit<import("@lynx-js/types").ScrollViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PickerOptionPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PickerViewFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PickerIndicator: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PickerColumnsPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PickerFade: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PickerViewLoading: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
