import type { NodesRef } from '@lynx-js/types';
import type { ReactNode, Ref } from '@lynx-js/react';
import type { QrCodeProps, QrCodeRef } from "../QrCode.jsx";
declare function useQrCodeController({ exportMode, className, style, onClick, onError, ...options }: QrCodeProps, ref: Ref<QrCodeRef>): {
    readonly className: string;
    readonly o: Required<import("../qrCodeModel.js").QrCodeOptions> | undefined;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly onClick: (() => void) | undefined;
    readonly text: string;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly exportMode: "browser" | "svg";
    readonly exporter: import("react").MutableRefObject<NodesRef | null>;
    readonly pending: import("react").MutableRefObject<Map<number, {
        resolve: (url: string) => void;
        reject: (error: Error) => void;
        timer: ReturnType<typeof setTimeout>;
    }>>;
    readonly onError: ((error: Error) => void) | undefined;
    readonly layout: {
        svg: string;
        codeSvg: string;
        logo: {
            x: number;
            y: number;
            width: number;
            height: number;
            radius: number;
        };
        options: Required<import("../qrCodeModel.js").QrCodeOptions>;
    } | undefined;
    readonly logo: {
        x: number;
        y: number;
        width: number;
        height: number;
        radius: number;
    } | undefined;
};
export type QrCodeRootState = NonNullable<ReturnType<typeof useQrCodeController>>;
export type QrCodeRootProps = QrCodeProps & {
    render: (state: QrCodeRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const QrCodeRoot: (props: import("../qrCodeModel.js").QrCodeOptions & {
    exportMode?: "svg" | "browser";
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
    onClick?: () => void;
    onError?: (error: Error) => void;
} & {
    render: (state: QrCodeRootState) => ReactNode;
} & import("react").RefAttributes<QrCodeRef>) => React.ReactElement | null;
export declare const QrCodeFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const QrCodeSurface: ((props: Omit<import("@lynx-js/types").ImageProps, "style"> & {
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const QrCodeSurfaceSvg: ((props: Omit<import("@lynx-js/types").SVGProps, "style"> & {
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const QrCodeLogo: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
