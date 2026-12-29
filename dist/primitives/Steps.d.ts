import type { ReactNode } from '@lynx-js/react';
import type { StepsProps } from "../Steps.jsx";
declare function useStepsController({ active, vertical, dot, space, alignCenter, children, className, style, }: StepsProps): {
    readonly vertical: boolean;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly items: import("@lynx-js/react").JSX.Element[];
    readonly active: number;
    readonly dot: boolean;
    readonly space: string | number | undefined;
    readonly alignCenter: boolean;
};
export type StepsRootState = NonNullable<ReturnType<typeof useStepsController>>;
export type StepsRootProps = StepsProps & {
    render: (state: StepsRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function StepsRoot({ render, ...props }: StepsRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const StepsFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StepFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StepHeader: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StepLine: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StepIndicator: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StepDot: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StepCircle: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StepNumber: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StepContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StepContext: import("react").Context<{
    index: number;
    count: number;
    active: number;
    vertical: boolean;
    dot: boolean;
    space?: number | string;
    alignCenter: boolean;
} | undefined>;
import type { StepProps } from "../Steps.jsx";
declare function useStepController({ title, description, icon, status, className, style }: StepProps): {
    readonly state: import("../Steps.jsx").StepStatus;
    readonly vertical: boolean;
    readonly dot: boolean;
    readonly group: {
        index: number;
        count: number;
        active: number;
        vertical: boolean;
        dot: boolean;
        space?: number | string;
        alignCenter: boolean;
    } | undefined;
    readonly className: string;
    readonly dimension: string | undefined;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly index: number;
    readonly title: ReactNode;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly icon: ReactNode;
    readonly glyphColor: "var(--cso-ui-text-muted)" | "var(--cso-ui-primary)" | "var(--cso-ui-danger)";
    readonly primary: "var(--cso-ui-primary)";
    readonly description: ReactNode;
};
export type StepRootState = NonNullable<ReturnType<typeof useStepController>>;
export type StepRootProps = StepProps & {
    render: (state: StepRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function StepRoot({ render, ...props }: StepRootProps): import("@lynx-js/react").JSX.Element | null;
export {};
