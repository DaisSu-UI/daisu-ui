import type { ReactNode } from '@lynx-js/react';
import type { MapCoordinate, MapPositionSignal, MapErrorSignal } from '../nativeElementModel.js';
import type { MapLocationProps } from "../MapLocation.jsx";
declare function useMapLocationController(props: MapLocationProps): {
    props: MapLocationProps;
    place: import("../nativeElementModel.js").MapPlace | null;
    key: string;
    markers: {
        id: string;
        title: string;
        latitude: number;
        longitude: number;
        draggable: boolean;
    }[];
    center: MapCoordinate | null;
    zoom: number;
    threeD: boolean;
    toggleDimension: () => void;
    recenter: () => void;
    addressHeight: number;
    measureAddress: (height: number) => void;
    receiveRegion: (point: MapPositionSignal) => void;
    receiveError: (error: MapErrorSignal) => void;
    ready: () => void;
    localeText: import("../locale.js").UiTranslate;
    error: string;
    dark: boolean;
};
export type MapLocationRootState = ReturnType<typeof useMapLocationController>;
export type MapLocationRootProps = MapLocationProps & {
    render: (state: MapLocationRootState) => ReactNode;
};
/** 只管理地图视野和错误状态，不持有可修改的选址或定位查询状态。 */
export declare function MapLocationRoot({ render, ...props }: MapLocationRootProps): ReactNode;
export declare const MapLocationFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const MapLocationStage: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const MapLocationControl: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const MapLocationAddress: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const MapLocationName: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const MapLocationDetail: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const MapLocationStatus: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
