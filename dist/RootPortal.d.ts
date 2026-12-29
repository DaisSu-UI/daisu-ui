import type { ReactNode } from '@lynx-js/react';
export { useHasRootPortal } from "./primitives/RootPortal.jsx";
export type RootPortalHostProps = {
    children?: ReactNode;
};
export type RootPortalProps = {
    children?: ReactNode;
};
/** Place once inside the page root, above transformed/clipped containers. */
export declare function RootPortalHost(props: RootPortalHostProps): import("@lynx-js/react").JSX.Element;
/** Native portal preserving the source theme and scoped configuration. */
export declare function RootPortal(props: RootPortalProps): import("@lynx-js/react").JSX.Element;
