import type { ReactNode } from '@lynx-js/react';
import type { CurtainProps } from "../Curtain.jsx";
declare function useCurtainController({ value, onChange, src, width, closePosition, closeOnClickModal, closeOnClick, zIndex, rootPortal, to, onNavigate, onClick, onClose, onClickModal, onClosed, onLoad, onError, renderClose, customCloseClass, customCloseStyle, className, style, onAfterLeave, ...lifecycle }: CurtainProps): {
    readonly lifecycle: {
        onBeforeEnter?: (() => void) | undefined;
        onEnter?: (() => void) | undefined;
        onAfterEnter?: (() => void) | undefined;
        onBeforeLeave?: (() => void) | undefined;
        onLeave?: (() => void) | undefined;
        closeButtonEffect?: import("../buttonEffect.js").ButtonEffect | undefined;
        closeButtonGlass?: import("../buttonEffect.js").ButtonGlassOptions | undefined;
        closeIconColor?: string | undefined;
    };
    readonly value: boolean;
    readonly failed: boolean;
    readonly close: (reason: "close" | "modal" | "image") => void;
    readonly onClickModal: (() => void) | undefined;
    readonly onAfterLeave: (() => void) | undefined;
    readonly rootPortal: boolean;
    readonly zIndex: number;
    readonly closeOnClickModal: boolean;
    readonly className: string;
    readonly actualWidth: number;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly src: string;
    readonly natural: {
        width: number;
        height: number;
    };
    readonly renderClose: ((close: () => void) => ReactNode) | undefined;
    readonly closePosition: import("../Curtain.jsx").CurtainClosePosition;
    readonly customCloseClass: string;
    readonly customCloseStyle: import("@lynx-js/types").CSSProperties | undefined;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly handlePopupChange: (show: boolean) => void;
    readonly handlePopupAfterLeave: () => void;
    readonly handleCurtainImageLoad: (e: import("@lynx-js/types").LoadEvent) => void;
    readonly handleCurtainImageError: (e: import("@lynx-js/types").ErrorEvent) => void;
    readonly handleCurtainImageTap: import("@lynx-js/types").EventHandler<import("@lynx-js/types").BaseTouchEvent<import("@lynx-js/types").Target>>;
    readonly handleLayerCloseButtonClose: () => void;
};
export type CurtainRootState = NonNullable<ReturnType<typeof useCurtainController>>;
export type CurtainRootProps = CurtainProps & {
    render: (state: CurtainRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function CurtainRoot(props: CurtainRootProps): import("@lynx-js/react").JSX.Element;
export declare const CurtainContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CurtainImage: ((props: Omit<import("@lynx-js/types").ImageProps, "style"> & {
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
