import { useElementBackend } from '../useElementBackend.js';
import { useMemo } from '@lynx-js/react';
import { normalizeMapConfig, validCoordinate } from '../nativeElementModel.js';
import { createViewPart, createTextPart } from "./parts.jsx";
export function MapViewRoot({ render, ...props }) {
    const mode = useElementBackend('daisu-map', props.mode);
    const config = useMemo(() => JSON.stringify(normalizeMapConfig(props)), [props.center?.latitude, props.center?.longitude, props.userLocation?.latitude, props.userLocation?.longitude, props.zoom, props.markers, props.selectable, props.gestures, props.dark, props.pitch, props.bearing, props.maxSearchRadius, props.query, props.reverseQuery]);
    const handleEvent = ({ detail }) => {
        'background only';
        if (!detail || typeof detail !== 'object')
            return;
        if (detail.type === 'error') {
            props.onError?.(detail);
            return;
        }
        if (detail.type === 'address') {
            props.onAddress?.(detail);
            return;
        }
        if (detail.type === 'places') {
            props.onPlaces?.(detail);
            return;
        }
        if (!validCoordinate(detail) || !Number.isFinite(detail.zoom))
            return;
        if (detail.type === 'ready')
            props.onReady?.(detail);
        else if (detail.type === 'regionchange')
            props.onRegionChange?.(detail);
        else if (detail.type === 'select')
            props.onSelect?.(detail);
        else if (detail.type === 'markertap')
            props.onMarkerTap?.(detail);
        else if (detail.type === 'markerdragend')
            props.onMarkerDragEnd?.(detail);
    };
    return render({ config, handleEvent, mode });
}
export function MapViewSurface(props) { return <daisu-map {...props}/>; }
export const MapViewFrame = createViewPart('MapViewFrame');
export const MapViewFallback = createTextPart('MapViewFallback');
