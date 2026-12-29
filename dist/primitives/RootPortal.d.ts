import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import type { ConfigProviderValue } from '../configContext.js';
export declare function useHasRootPortal(): boolean;
export type RootPortalHostRootProps = {
    children?: ReactNode;
    render: (state: {
        children?: ReactNode;
        attach: (node: NodesRef | null) => void;
    }) => ReactNode;
};
/** Render children and exactly one PortalTargetPart with ref={attach} at the page root. */
export declare function RootPortalHostRoot({ children, render }: RootPortalHostRootProps): import("@lynx-js/react").JSX.Element;
export type RootPortalRootProps = {
    children?: ReactNode;
    render: (state: {
        config: ConfigProviderValue | undefined;
        children?: ReactNode;
    }) => ReactNode;
};
/** Native portal and scoped configuration; structure/appearance belongs to render. */
export declare function RootPortalRoot({ children, render }: RootPortalRootProps): ReactNode;
export declare const PortalTargetPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PortalScope: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
