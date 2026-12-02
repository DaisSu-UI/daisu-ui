import type { MapCoordinate } from "./nativeElementModel.js";

/** 逆地理候选的坐标用于匹配，不用于替换设备定位坐标。 */
export type MapLocationCandidate = Partial<MapCoordinate> & {
  id?: string;
  name: string;
  distance?: number;
  typeCode?: string;
  parentId?: string;
};
export type MapLocationArea = MapLocationCandidate & {
  /** 高德 AOI 边界距离；明确返回 0 才表示定位点位于区域内。 */
  distance?: number;
  area?: number;
};
export type MapLocationGeocoding = {
  buildingName?: string;
  pois?: MapLocationCandidate[];
  areas?: MapLocationArea[];
};
type Location = MapCoordinate & {
  name?: string;
  poiId?: string;
  accuracy?: number;
  geocoding?: MapLocationGeocoding;
};
const normalize = (value?: string) =>
  typeof value === "string"
    ? value.replace(/\s+/g, "").toLocaleLowerCase()
    : "";
const validPoint = (point: Partial<MapCoordinate>) =>
  Number.isFinite(point.latitude) &&
  Math.abs(point.latitude!) <= 90 &&
  Number.isFinite(point.longitude) &&
  Math.abs(point.longitude!) <= 180;
const positive = (value?: number) => Number.isFinite(value) && value! >= 0;
export function mapLocationDistance(
  a: MapCoordinate,
  b: MapCoordinate,
): number {
  const radians = Math.PI / 180;
  const lat = (b.latitude - a.latitude) * radians;
  const lng = (b.longitude - a.longitude) * radians;
  const value =
    Math.sin(lat / 2) ** 2 +
    Math.cos(a.latitude * radians) *
      Math.cos(b.latitude * radians) *
      Math.sin(lng / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, value)));
}
const isSite = (name: string) =>
  /(?:园区|产业园|软件园|科技园|工业园|社区|小区|校区|大学|学校|医院|广场|公园|景区)$/.test(
    name,
  );
const isBuilding = (place: MapLocationCandidate) =>
  !isSite(place.name) &&
  (/^1202\d{2}$/.test(place.typeCode ?? "") ||
    /(?:[A-Za-z0-9一二三四五六七八九十甲乙丙丁]+(?:座|栋|幢|号楼)|大厦|写字楼|办公楼|楼宇|宿舍楼|教学楼|住院楼|门诊楼|住宅楼|公寓楼|tower|building)(?:[（(][^）)]*[）)])?$/i.test(
      place.name,
    ));

/** 不依赖服务列表顺序；AOI ID 不得冒充 POI ID。 */
export function matchMapLocation(
  location: Location,
  previous?: Location,
): {
  name?: string;
  poiId?: string;
} {
  const data = location.geocoding;
  const fallback = {
    name: location.name?.trim() || undefined,
    poiId: location.poiId?.trim() || undefined,
  };
  if (!data || !validPoint(location)) return fallback;
  const distance = (place: MapLocationCandidate) =>
    validPoint(place)
      ? mapLocationDistance(location, place as MapCoordinate)
      : place.latitude !== undefined || place.longitude !== undefined
        ? Infinity
        : positive(place.distance)
          ? place.distance!
          : Infinity;
  const pois = (data.pois ?? [])
    .filter((place) => typeof place?.name === "string" && place.name.trim())
    .map((place) => ({
      ...place,
      name: place.name.trim(),
      meters: distance(place),
    }))
    .filter((place) => place.meters <= 200)
    .sort(
      (a, b) =>
        a.meters - b.meters ||
        normalize(a.name).localeCompare(normalize(b.name)) ||
        (a.id ?? "").localeCompare(b.id ?? ""),
    );
  const seen = new Set<string>();
  const unique = pois.filter((place) => {
    const key = place.id || normalize(place.name);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const areas = (data.areas ?? []).filter(
    (area) =>
      typeof area?.name === "string" && area.name.trim() && area.distance === 0,
  );
  const contained = (items: MapLocationArea[]) => {
    const sorted = [...items].sort(
      (a, b) =>
        (positive(a.area) && a.area! > 0 ? a.area! : Infinity) -
        (positive(b.area) && b.area! > 0 ? b.area! : Infinity),
    );
    const best = sorted[0],
      next = sorted[1];
    if (
      !best ||
      (next &&
        normalize(best.name) !== normalize(next.name) &&
        (!positive(best.area) ||
          best.area! <= 0 ||
          !positive(next.area) ||
          next.area! <= best.area!))
    )
      return;
    return best;
  };
  const result = (place: MapLocationCandidate, area = false) => ({
    name: place.name.trim(),
    poiId: area
      ? unique.find((poi) => normalize(poi.name) === normalize(place.name))?.id
      : place.id?.trim() || undefined,
  });
  const insideBuilding = contained(areas.filter(isBuilding));
  if (insideBuilding) return result(insideBuilding, true);
  const buildingName = data.buildingName?.trim();
  if (buildingName && !isSite(buildingName))
    return {
      name: buildingName,
      poiId: unique.find(
        (poi) => normalize(poi.name) === normalize(buildingName),
      )?.id,
    };
  const site = contained(areas.filter((area) => !isBuilding(area)));
  const siteId =
    site &&
    unique.find((poi) => normalize(poi.name) === normalize(site.name))?.id;
  const accuracy = positive(location.accuracy) ? location.accuracy! : 30;
  // POI 中心点可能位于楼宇另一端，优先看定位误差范围是否覆盖建筑边界。
  // 精度未知时不采用“可能在楼内”的推断；多个边界相近时也不强选。
  if (positive(location.accuracy)) {
    const nearbyAreas = (data.areas ?? [])
      .filter(
        (area) =>
          typeof area?.name === "string" &&
          isBuilding(area) &&
          positive(area.distance) &&
          area.distance! > 0 &&
          area.distance! <= 200,
      )
      .sort((a, b) => a.distance! - b.distance!);
    const one = nearbyAreas[0],
      two = nearbyAreas.find(
        (area) => normalize(area.name) !== normalize(one?.name),
      );
    const distinct =
      one &&
      (!two ||
        two.distance! - one.distance! >=
          Math.max(5, Math.min(20, accuracy / 3)));
    if (distinct && one.distance! <= Math.min(80, accuracy))
      return result(one, true);
    // 已有匹配遇到几米定位抖动时保留名称；不扩大真实精度，也不改变坐标。
    if (
      distinct &&
      previous &&
      validPoint(previous) &&
      previous.poiId &&
      result(one, true).poiId === previous.poiId &&
      one.distance! <= Math.min(80, accuracy + 5) &&
      mapLocationDistance(location, previous) <=
        Math.min(15, Math.max(5, accuracy / 2))
    )
      return result(one, true);
  }
  const radius = Math.min(80, Math.max(25, accuracy));
  const buildings = unique.filter(
    (place) =>
      isBuilding(place) &&
      place.meters <= radius &&
      !(siteId && place.parentId && place.parentId !== siteId),
  );
  const best = buildings[0],
    next = buildings[1];
  // 定位误差范围内两个楼栋距离相近时，保留园区级名称，避免反复在 A/B 座间跳动。
  const separation = Math.max(10, Math.min(35, accuracy / 2));
  if (best && (!next || next.meters - best.meters >= separation))
    return result(best);
  if (site) return result(site, true);
  if (buildingName)
    return {
      name: buildingName,
      poiId: unique.find(
        (poi) => normalize(poi.name) === normalize(buildingName),
      )?.id,
    };
  const broad = unique.find((place) => isSite(place.name));
  if (broad) return result(broad);
  const other = unique.find((place) => !isBuilding(place));
  return other ? result(other) : fallback;
}
