import type { ElementBackend } from '../nativeElementBackend.js';
import type { StandardProps } from '@lynx-js/types';
import type { MapViewProps } from "../MapView.jsx";
import type { MapSignal } from '../nativeElementModel.js';
export type NativeMapProps = StandardProps & {
    'map-config': string;
    bindmapevent?: (event: {
        detail: MapSignal;
    }) => void;
};
declare module '@lynx-js/types' {
    interface IntrinsicElements {
        'daisu-map': NativeMapProps;
    }
}
declare global {
    namespace JSX {
        interface IntrinsicElements {
            'daisu-map': NativeMapProps;
        }
    }
}
export declare function MapViewRoot({ render, ...props }: MapViewProps & {
    render: (state: {
        mode: ElementBackend;
        config: string;
        handleEvent: (event: {
            detail: MapSignal;
        }) => void;
    }) => import('@lynx-js/react').ReactNode;
}): import("react").ReactNode;
export declare function MapViewSurface(props: NativeMapProps): import("@lynx-js/react").JSX.Element;
export declare const MapViewFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: import("react").ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const MapViewFallback: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: import("react").ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
