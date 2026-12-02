import type { MapCoordinate, MapPlace } from "./nativeElementModel.js";
export function locationErrorMessage(
  error: string,
  text: (value: string) => string = (value) => value,
): string {
  if (/location_stale/.test(error)) return text("定位结果已过期，请重新定位");
  if (/location_inaccurate/.test(error))
    return text("定位精度不足，请重新定位或手动选址");
  if (/location_metadata_invalid/.test(error))
    return text("定位质量信息无效，请重新定位");
  if (/permission|denied/i.test(error))
    return text("定位权限未开启，请授权后点击重新定位");
  if (/timeout/i.test(error)) return text("定位超时，请点击重新定位");
  if (/unavailable|unsupported/i.test(error))
    return text("当前位置不可用，请检查定位服务后重试");
  return text("获取当前位置失败，请点击重新定位重试");
}

export function nearestPlace(
  places: readonly MapPlace[],
  center: MapCoordinate,
): MapPlace | null {
  const radians = Math.PI / 180;
  const distance = (place: MapPlace) => {
    if (Number.isFinite(place.distance) && place.distance! >= 0)
      return place.distance!;
    const lat = (place.latitude - center.latitude) * radians;
    const lng = (place.longitude - center.longitude) * radians;
    const a =
      Math.sin(lat / 2) ** 2 +
      Math.cos(center.latitude * radians) *
        Math.cos(place.latitude * radians) *
        Math.sin(lng / 2) ** 2;
    return 12742000 * Math.asin(Math.sqrt(Math.min(1, a)));
  };
  return places.reduce<MapPlace | null>(
    (best, place) => (!best || distance(place) < distance(best) ? place : best),
    null,
  );
}
