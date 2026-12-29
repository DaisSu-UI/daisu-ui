import type { ReactNode } from '@lynx-js/react';
export type KeyboardProviderProps = {
    children?: ReactNode;
};
/** Share keyboard state between page fields, scroll viewports, overlays and host lifecycle hooks. */
export declare function KeyboardProvider(props: KeyboardProviderProps): import("@lynx-js/react").JSX.Element;
