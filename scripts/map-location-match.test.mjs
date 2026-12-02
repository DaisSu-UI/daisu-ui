import {
  describeMapPlace,
  withMapPlaceMetadata,
} from "../packages/daisu-ui/dist/mapAddress.js";
import test from "node:test";
import assert from "node:assert/strict";
import { matchMapLocation } from "../packages/daisu-ui/dist/mapLocationMatch.js";
const point = {
  latitude: 36.67,
  longitude: 117.13,
  accuracy: 30,
  name: "门牌地址",
};
const poi = (id, name, meters, extra = {}) => ({
  id,
  name,
  latitude: point.latitude + meters / 111195,
  longitude: point.longitude,
  ...extra,
});
const park = poi("park", "科技园", 80);
const a = poi("a", "科技园大厦A座", 60);
const b = poi("b", "科技园大厦B座", 6);
const match = (pois, extra = {}) =>
  matchMapLocation({ ...point, geocoding: { pois, ...extra } });

test("不取服务首项：距离足够明确的具体楼栋优先于园区，列表换序结果一致", () => {
  for (const list of [
    [park, a, b],
    [b, park, a],
    [a, b, park],
  ])
    assert.deepEqual(match(list), { name: b.name, poiId: "b" });
});
test("建筑级 AOI 包含优先于 POI 中心点远近，区域 ID 不冒充 POI ID", () => {
  const result = match([park, poi("a", a.name, 1), poi("b", b.name, 40)], {
    buildingName: "科技园",
    areas: [{ id: "aoi-b", name: b.name, distance: 0, area: 3000 }],
  });
  assert.deepEqual(result, { name: b.name, poiId: "b" });
  assert.deepEqual(
    match([park], {
      areas: [{ id: "aoi-b", name: b.name, distance: 0, area: 3000 }],
    }),
    { name: b.name, poiId: undefined },
  );
});
test("有层级区域时选更小的建筑；冲突区域同等大小时保留园区", () => {
  const broad = { id: "aoi-park", name: park.name, distance: 0, area: 100000 };
  const one = { id: "aoi-a", name: a.name, distance: 0, area: 3000 };
  const two = { id: "aoi-b", name: b.name, distance: 0, area: 3000 };
  assert.equal(match([park], { areas: [broad, two] }).name, b.name);
  for (const areas of [
    [broad, one, two],
    [two, one, broad],
  ])
    assert.equal(match([park], { areas }).name, park.name);
});
test("A/B 座落在定位误差范围且距离相近，不强选楼栋或因列表换序跳动", () => {
  const one = poi("a", a.name, 12),
    two = poi("b", b.name, 18);
  for (const pois of [
    [park, one, two],
    [two, one, park],
  ])
    assert.deepEqual(match(pois), { name: park.name, poiId: "park" });
});
test("定位精度较差时需要更大的距离差才能细化到楼栋", () => {
  const geocoding = {
    pois: [park, poi("a", a.name, 12), poi("b", b.name, 35)],
  };
  assert.equal(
    matchMapLocation({ ...point, accuracy: 10, geocoding }).name,
    a.name,
  );
  assert.equal(
    matchMapLocation({ ...point, accuracy: 60, geocoding }).name,
    park.name,
  );
});
test("逆地理明确给出建筑名称时采用该名称，不被最近商店或园区覆盖", () => {
  assert.deepEqual(
    match([park, poi("shop", "便利店", 1), a], { buildingName: a.name }),
    { name: a.name, poiId: "a" },
  );
  assert.equal(
    match([park, b], { buildingName: "技术研究中心" }).name,
    "技术研究中心",
  );
});
test("子 POI 参与楼栋匹配，有明确父级冲突时排除相邻园区的楼栋", () => {
  const areas = [{ id: "area-park", name: park.name, distance: 0 }];
  assert.equal(
    match([park, { ...b, parentId: "park" }, a], { areas }).name,
    b.name,
  );
  assert.equal(
    match(
      [
        park,
        poi("a", a.name, 8, { parentId: "park" }),
        { ...b, parentId: "other-park" },
      ],
      { areas },
    ).name,
    a.name,
  );
});
test("公司或商铺名称不会因其中含楼栋信息而被当作建筑", () => {
  const company = poi("company", "科技园大厦B座某某有限公司", 1, {
    typeCode: "170000",
  });
  assert.equal(match([park, company, b, a]).name, b.name);
});
test("区域边界距离缺失或超出精度范围，不作为匹配证据；POI 坐标优先于默认零距离", () => {
  const far = poi("far", "远处大厦C座", 500, { distance: 0 });
  assert.equal(
    match([park, far], {
      areas: [{ name: far.name }, { name: far.name, distance: 100 }],
    }).name,
    park.name,
  );
});
test("拒绝无效坐标/距离，不将损坏候选自动选中", () => {
  const invalid = {
    id: "bad",
    name: "错误大厦B座",
    latitude: 999,
    longitude: 117,
    distance: 0,
  };
  assert.equal(match([invalid, park]).name, park.name);
  assert.deepEqual(
    matchMapLocation({
      ...point,
      geocoding: {
        pois: [
          { name: b.name, distance: -1 },
          { name: a.name, distance: NaN },
        ],
      },
    }),
    { name: point.name, poiId: undefined },
  );
});
test("同一 POI 重复出现不制造楼栋歧义；不修改宿主原始数据或真实定位坐标", () => {
  const input = { ...point, geocoding: { pois: [park, b, { ...b }, a] } };
  const before = JSON.stringify(input);
  assert.equal(matchMapLocation(input).name, b.name);
  assert.equal(JSON.stringify(input), before);
});
test("兼容旧宿主无候选数据；只有名称无空间证据的首项不直接充当楼栋", () => {
  assert.deepEqual(
    matchMapLocation({ ...point, name: "已有地名", poiId: "legacy" }),
    { name: "已有地名", poiId: "legacy" },
  );
  assert.deepEqual(match([{ id: "b", name: b.name }]), {
    name: point.name,
    poiId: undefined,
  });
});

test("建筑中心点较远时使用边界与定位精度匹配；边界在误差范围外不强选", () => {
  const geocoding = {
    pois: [park, poi("b", b.name, 88)],
    areas: [
      { name: park.name, distance: 0, area: 200000 },
      { name: b.name, distance: 24, area: 8000 },
    ],
  };
  assert.deepEqual(matchMapLocation({ ...point, accuracy: 30, geocoding }), {
    name: b.name,
    poiId: "b",
  });
  assert.equal(
    matchMapLocation({ ...point, accuracy: 5, geocoding }).name,
    park.name,
  );
  assert.equal(
    matchMapLocation({ ...point, accuracy: undefined, geocoding }).name,
    park.name,
  );
});
test("定位误差同时覆盖多个相近建筑边界时保留园区，边界候选换序不改变结果", () => {
  const one = { name: a.name, distance: 20, area: 8000 },
    two = { name: b.name, distance: 24, area: 8000 },
    site = { name: park.name, distance: 0, area: 200000 };
  for (const areas of [
    [site, one, two],
    [two, one, site],
  ])
    assert.equal(
      matchMapLocation({
        ...point,
        geocoding: {
          pois: [park, poi("a", a.name, 90), poi("b", b.name, 88)],
          areas,
        },
      }).name,
      park.name,
    );
});

test("已有楼栋匹配在小幅定位抖动时保持稳定；明显移动、精度变化或包含冲突时不沿用", () => {
  const previous = { ...point, name: b.name, poiId: "b" };
  const geocoding = {
    pois: [park, poi("b", b.name, 88)],
    areas: [
      { name: park.name, distance: 0, area: 200000 },
      { name: b.name, distance: 32.9, area: 8000 },
    ],
  };
  const current = {
    ...point,
    latitude: point.latitude + 3 / 111195,
    geocoding,
  };
  assert.equal(matchMapLocation(current).name, park.name);
  assert.equal(matchMapLocation(current, previous).name, b.name);
  assert.equal(
    matchMapLocation({ ...current, accuracy: 5 }, previous).name,
    park.name,
  );
  assert.equal(
    matchMapLocation(
      { ...current, latitude: point.latitude + 40 / 111195 },
      previous,
    ).name,
    park.name,
  );
  assert.equal(
    matchMapLocation(
      {
        ...current,
        geocoding: {
          ...geocoding,
          areas: [
            ...geocoding.areas,
            { name: a.name, distance: 0, area: 8000 },
          ],
        },
      },
      previous,
    ).name,
    a.name,
  );
});

test("地图中心逆地理不借用 556 米外 POI；结构化地址和坐标保留", () => {
  const center = { latitude: 36.7, longitude: 117.16 };
  const place = describeMapPlace(
    center,
    {
      name: "舜华路",
      address: "山东省济南市舜华路",
      addressComponents: { city: "济南市" },
      geocoding: {
        pois: [
          {
            id: "far",
            name: "远处大厦B座",
            latitude: 36.705,
            longitude: 117.16,
            distance: 556,
          },
        ],
      },
    },
    "map",
  );
  assert.equal(place.name, "舜华路");
  assert.equal(place.poiId, undefined);
  assert.equal(place.source, "map");
  assert.equal(place.addressComponents.city, "济南市");
  assert.equal(place.latitude, center.latitude);
  assert.equal(place.coordinateSystem, "gcj02");
});
test("逆地理匹配到近处 POI 时分别保留中心与 POI 坐标；楼栋包含证据优先", () => {
  const center = { latitude: 36.7, longitude: 117.16 };
  const value = {
    name: "舜华路",
    address: "B座完整地址",
    geocoding: {
      areas: [{ name: "科技园大厦B座", distance: 0, area: 8000 }],
      pois: [
        {
          id: "b",
          name: "科技园大厦B座",
          latitude: 36.7001,
          longitude: 117.16,
        },
      ],
    },
  };
  const place = describeMapPlace(center, value, "map");
  assert.equal(place.name, "科技园大厦B座");
  assert.equal(place.poiId, "b");
  assert.equal(place.poiCoordinate.latitude, 36.7001);
  assert.equal(place.latitude, 36.7);
  assert.equal(place.id, "map-center");
  assert.equal(place.matchBasis, "building-area");
  const chosen = withMapPlaceMetadata(
    { id: "b", name: "B座", address: "B座地址", ...place.poiCoordinate },
    "poi",
  );
  assert.equal(chosen.source, "poi");
  assert.equal(chosen.latitude, 36.7001);
});
