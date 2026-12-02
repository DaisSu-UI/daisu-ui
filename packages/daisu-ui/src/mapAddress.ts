import type {
  MapCoordinate,
  MapPlace,
  MapAddressResult,
  MapSelectionSource,
  MapAddressComponents,
} from "./nativeElementModel.js";
import { mapLocationDistance, matchMapLocation } from "./mapLocationMatch.js";

const cleanAddressComponents = (
  fields?: MapAddressComponents,
): MapAddressComponents | undefined => {
  if (!fields) return;
  return Object.fromEntries(
    Object.entries(fields)
      .filter(([, value]) => typeof value === "string" && value.trim())
      .map(([key, value]) => [key, value!.trim()]),
  );
};

/** 名称匹配依据随结果返回，业务无需根据标题反推定位来源。 */
export function describeMapPlace(
  point: MapCoordinate,
  value: MapAddressResult & { poiId?: string; accuracy?: number },
  source: MapSelectionSource,
  previous?: Parameters<typeof matchMapLocation>[1],
): MapPlace {
  const raw = value.geocoding;
  // 手选坐标没有 GPS 误差；只允许 25 米内 POI 为名称候选，不借用远处楼栋。
  const geocoding =
    source === "map" && raw
      ? {
          ...raw,
          pois: raw.pois?.filter((poi) =>
            Number.isFinite(poi.latitude) && Number.isFinite(poi.longitude)
              ? mapLocationDistance(point, poi as MapCoordinate) <= 25
              : Number.isFinite(poi.distance) &&
                poi.distance! >= 0 &&
                poi.distance! <= 25,
          ),
        }
      : raw;
  const matched = matchMapLocation(
    {
      ...point,
      ...value,
      geocoding,
      ...(source === "map" ? { accuracy: 0 } : {}),
    },
    previous,
  );
  const poi = geocoding?.pois?.find(
    (item) => item.id && item.id === matched.poiId,
  );
  const area = geocoding?.areas?.find(
    (item) => item.name.trim() === matched.name,
  );
  const address = value.address?.trim() || "";
  const name =
    matched.name ||
    address ||
    `${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}`;
  const matchBasis: MapPlace["matchBasis"] =
    area?.distance === 0
      ? /(?:园|区|大学|学校|医院|广场)$/.test(area.name)
        ? "site-area"
        : "building-area"
      : geocoding?.buildingName?.trim() === matched.name
        ? "building-name"
        : area
          ? "nearby-building"
          : poi
            ? "poi"
            : address
              ? "address"
              : "coordinate";
  return {
    ...point,
    id: source === "location" ? "current-coordinate" : "map-center",
    name,
    address,
    coordinateSystem: "gcj02",
    source,
    matchBasis,
    ...(matched.poiId ? { poiId: matched.poiId } : {}),
    ...(poi && Number.isFinite(poi.latitude) && Number.isFinite(poi.longitude)
      ? {
          poiCoordinate: { latitude: poi.latitude!, longitude: poi.longitude! },
        }
      : {}),
    ...(value.addressComponents
      ? { addressComponents: cleanAddressComponents(value.addressComponents) }
      : {}),
  };
}

export function withMapPlaceMetadata(
  place: MapPlace,
  source: MapSelectionSource,
): MapPlace {
  return {
    ...place,
    ...(place.addressComponents
      ? { addressComponents: cleanAddressComponents(place.addressComponents) }
      : {}),
    coordinateSystem: "gcj02",
    source: place.source ?? source,
    ...(source === "poi"
      ? {
          poiId: place.poiId ?? place.id,
          poiCoordinate: place.poiCoordinate ?? {
            latitude: place.latitude,
            longitude: place.longitude,
          },
          matchBasis: place.matchBasis ?? "poi",
        }
      : {}),
  };
}
