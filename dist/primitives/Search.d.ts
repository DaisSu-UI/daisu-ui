import type { ReactNode } from '@lynx-js/react';
import type { Ref } from '@lynx-js/react';
import type { SearchProps, SearchRef } from "../Search.jsx";
declare function useSearchController({ value, defaultValue, onChange, type, placeholder, cancelTxt, variant, hideCancel, disabled, maxlength, placeholderLeft, focus, focusWhenClear, placeholderColor, prefix, inputSuffix, suffix, onSearch, onCancel, onClear, onFocus, onBlur, onTap, inputClassName, className, style, }: SearchProps, ref: Ref<SearchRef>): {
    readonly variant: "light" | "filled" | "plain";
    readonly disabled: boolean;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly onTap: (() => void) | undefined;
    readonly prefix: ReactNode;
    readonly cover: boolean;
    readonly input: import("react").RefObject<import("../TextField.jsx").TextFieldRef>;
    readonly type: "number" | "text" | "digit" | "password" | "tel" | "email";
    readonly text: string;
    readonly update: (next: string) => void;
    readonly placeholder: string;
    readonly placeholderColor: string | undefined;
    readonly limit: number;
    readonly inputClassName: string;
    readonly blurTimer: import("react").MutableRefObject<number | undefined>;
    readonly setActive: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    readonly onFocus: ((event: import("../TextField.jsx").TextFieldEvent) => void) | undefined;
    readonly onBlur: ((event: import("../TextField.jsx").TextFieldEvent) => void) | undefined;
    readonly onSearch: ((event: {
        value: string;
    }) => void) | undefined;
    readonly requestFocus: () => void;
    readonly clear: () => void;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly inputSuffix: ReactNode;
    readonly hideCancel: boolean;
    readonly suffix: ReactNode;
    readonly onCancel: ((event: {
        value: string;
    }) => void) | undefined;
    readonly cancelTxt: string;
};
export type SearchRootState = NonNullable<ReturnType<typeof useSearchController>>;
export type SearchRootProps = SearchProps & {
    render: (state: SearchRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const SearchRoot: (props: import("../buttonEffect.js").GlassEffectProps & {
    value?: string;
    defaultValue?: string;
    onChange?: (event: {
        value: string;
    }) => void;
    type?: import("../Input.jsx").InputProps["type"];
    placeholder?: string;
    cancelTxt?: string;
    variant?: "plain" | "filled" | "light";
    hideCancel?: boolean;
    disabled?: boolean;
    maxlength?: number | string;
    placeholderLeft?: boolean;
    focus?: boolean;
    focusWhenClear?: boolean;
    placeholderColor?: string;
    prefix?: ReactNode;
    inputSuffix?: ReactNode;
    suffix?: ReactNode;
    onSearch?: (event: {
        value: string;
    }) => void;
    onCancel?: (event: {
        value: string;
    }) => void;
    onClear?: () => void;
    onFocus?: (event: import("../TextField.jsx").TextFieldEvent) => void;
    onBlur?: (event: import("../TextField.jsx").TextFieldEvent) => void;
    onTap?: () => void;
    inputClassName?: string;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
} & {
    render: (state: SearchRootState) => ReactNode;
} & import("react").RefAttributes<import("../TextField.jsx").TextFieldRef>) => React.ReactElement | null;
export declare const SearchGlyph: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchBlock: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchOutline: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchPrefix: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchField: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchEditArea: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchCover: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchPlaceholder: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchClear: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchInputSuffix: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchSuffix: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SearchCancel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
