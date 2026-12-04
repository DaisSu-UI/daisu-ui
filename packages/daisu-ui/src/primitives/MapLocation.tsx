import { useEffect, useMemo, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import { useConfigProvider } from '../configContext.js';
import { useLocale } from '../useLocale.js';
import { validCoordinate } from '../nativeElementModel.js';
import type { MapCoordinate, MapPositionSignal, MapErrorSignal } from '../nativeElementModel.js';
import type { MapLocationProps } from '../MapLocation.js';
import { createViewPart, createTextPart } from './parts.js';

function useMapLocationController(props: MapLocationProps) {
  const config = useConfigProvider();
  const { t: localeText } = useLocale();
  const place = props.value && validCoordinate(props.value) ? props.value : null;
  const key = place ? JSON.stringify([place.id, place.latitude, place.longitude]) : '';
  const [viewport, setViewport] = useState<{ key: string; center: MapCoordinate; zoom: number } | null>(null);
  const [failure, setFailure] = useState({ key: '', message: '' });
  const [threeD, setThreeD] = useState(false);
  useEffect(() => { if (props.active === false) setThreeD(false); }, [props.active]);
  const [addressHeight, setAddressHeight] = useState(140 + Math.max(0, props.safeAreaBottom ?? 0));
  const markers = useMemo(() => place ? [{ id: place.id || 'map-location', title: place.name, latitude: place.latitude, longitude: place.longitude, draggable: false }] : [], [place?.id, place?.name, place?.latitude, place?.longitude]);
  const center = viewport?.key === key ? viewport.center : place;
  const zoom = viewport?.key === key ? viewport.zoom : (props.zoom ?? 16.7);
  const recenter = () => {
    'background only';
    if (props.active === false || !place) return;
    setViewport({ key, center: { latitude: place.latitude, longitude: place.longitude }, zoom });
  };
  const measureAddress = (height: number) => {
    'background only';
    if (Number.isFinite(height) && height > 0) setAddressHeight(height);
  };
  const receiveRegion = (point: MapPositionSignal) => {
    'background only';
    if (props.active === false || !place || point.source !== 'gesture') return;
    setViewport({ key, center: { latitude: point.latitude, longitude: point.longitude }, zoom: point.zoom });
  };
  const receiveError = (error: MapErrorSignal) => {
    'background only';
    if (props.active === false) return;
    setFailure({ key, message: error.message });
    props.onError?.(error);
  };
  const ready = () => {
    'background only';
    setFailure({ key, message: '' });
  };
  const toggleDimension = () => {
    'background only';
    if (props.active !== false) setThreeD(value => !value);
  };
  return { props, place, key, markers, center, zoom, threeD, toggleDimension, recenter, addressHeight, measureAddress, receiveRegion, receiveError, ready, localeText, error: failure.key === key ? failure.message : '', dark: props.dark ?? (config.theme === 'dark') };
}
export type MapLocationRootState = ReturnType<typeof useMapLocationController>;
export type MapLocationRootProps = MapLocationProps & { render: (state: MapLocationRootState) => ReactNode };
/** 只管理地图视野和错误状态，不持有可修改的选址或定位查询状态。 */
export function MapLocationRoot({ render, ...props }: MapLocationRootProps) {
  const state = useMapLocationController(props);
  return props.active === false ? null : render(state);
}
export const MapLocationFrame = createViewPart('MapLocationFrame');
export const MapLocationStage = createViewPart('MapLocationStage');
export const MapLocationControl = createViewPart('MapLocationControl');
export const MapLocationAddress = createViewPart('MapLocationAddress');
export const MapLocationName = createTextPart('MapLocationName');
export const MapLocationDetail = createTextPart('MapLocationDetail');
export const MapLocationStatus = createTextPart('MapLocationStatus');
