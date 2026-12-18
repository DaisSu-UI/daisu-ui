import test from "node:test";
import assert from "node:assert/strict";
import { createPickerHarness } from "./helpers/map-picker-harness.mjs";
import {
  inspectPickerLocation,
  pickerLocationPolicy,
} from "../packages/daisu-ui/dist/mapPickerLocation.js";
const saved = {
  id: "saved",
  name: "原已选地址",
  address: "原完整地址",
  latitude: 36.67,
  longitude: 117.13,
};
const other = {
  id: "other",
  name: "另一地址",
  address: "另一完整地址",
  latitude: 36.68,
  longitude: 117.14,
  distance: 10,
};
const boot = (h) => {
  h.render();
  h.map().onReady();
  h.render();
  h.advance();
};
const result = (h, request = h.locations.at(-1), data = {}) => {
  request.callback({
    data: {
      latitude: 36.69,
      longitude: 117.15,
      accuracy: 10,
      timestamp: h.now,
      address: "真实定位完整地址",
      ...data,
    },
  });
  h.render();
};
const reply = (h) => {
  h.map().onPlaces({ requestId: h.map().query.id, places: [other] });
  h.render();
};

test("选址页收起时地图与面板为 7:3，展开时为 3:7，安全区包含在面板内", () => {
  for (const height of [480, 800, 1200]) {
    const h = createPickerHarness({ safeAreaBottom: 34 });
    try {
      h.render();
      h.nodes().find((node) => node.props?.className?.startsWith("ui-map-picker ui-map-picker-"))
        .props.bindlayoutchange({ detail: { height } });
      h.render();
      const stage = () => h.nodes().find((node) => node.props?.className === "ui-map-picker-stage");
      const panel = () => h.nodes().find((node) => node.type === "FloatingPanel");
      assert.equal(h.current.shown, height * 0.3);
      assert.equal(Number.parseFloat(stage().props.style.height), height * 0.7);
      assert.equal(panel().props.safeAreaBottom, 34);
      panel().props.onHeightChange({ height: h.current.high });
      h.render();
      assert.equal(h.current.shown, height * 0.7);
      assert.equal(Number.parseFloat(stage().props.style.height), height * 0.3);
      assert.equal(panel().props.safeAreaBottom, 34);
      panel().props.onHeightChange({ height: h.current.low });
      h.render();
      assert.equal(h.current.shown, height * 0.3);
      assert.equal(Number.parseFloat(stage().props.style.height), height * 0.7);
    } finally { h.cleanup(); }
  }
});

test("defaultValue 首次回显且不定位；附近结果与 defaultValue 后续变化不会覆盖已有地址", () => {
  const h = createPickerHarness({ defaultValue: saved });
  try {
    boot(h);
    assert.equal(h.locations.length, 0);
    assert.equal(h.current.selected.id, "saved");
    assert.equal(h.map().center.latitude, saved.latitude);
    assert.equal(h.map().query.center.latitude, saved.latitude);
    reply(h);
    assert.equal(h.current.selected.id, "saved");
    assert.equal(h.current.savedSelection.id, "saved");
    h.map().onError({ message: "地图暂不可用" });
    h.render();
    assert.equal(h.current.selected.id, "saved", "地图报错保留已有地址");
    h.map().onReady();
    h.render();
    h.advance();
    reply(h);
    h.setOptions({ defaultValue: other });
    assert.equal(h.current.selected.id, "saved");
    h.nodes()
      .find((n) => n.type === "Button" && n.props.accessibilityLabel === "确认")
      .props.onTap();
    assert.equal(h.confirmed[0].id, "saved");
  } finally {
    h.cleanup();
  }
});

for (const controlled of [false, true]) {
  test(`${controlled ? "受控" : "非受控"}切换选中项保留回显行与列表顺序，不增删内容行`, () => {
    const h = createPickerHarness(controlled ? { value: saved } : { defaultValue: saved });
    try {
      boot(h);
      const duplicate = { ...saved, id: "poi-saved" };
      const third = { ...other, id: "third", name: "第三个地点" };
      h.map().onPlaces({ requestId: h.map().query.id, places: [duplicate, other, third] });
      h.render();
      const rows = () => h.nodes().filter((node) => node.props?.className?.includes("ui-map-picker-place-row"));
      const checks = () => h.nodes().filter((node) => node.props?.className === "ui-map-picker-place-check");
      assert.equal(rows().length, 3);
      assert.equal(checks().length, 3, "每行固定保留勾选槽位，避免选中时增删 SVG");
      for (const place of [other, third, saved]) {
        h.current.choose(place);
        h.render();
        if (controlled) h.setOptions({ value: h.changes.at(-1) });
        assert.equal(rows().length, 3, "手选不能移除顶部回显行或重新插入重复 POI");
        assert.equal(h.current.savedSelection.id, saved.id);
        assert.deepEqual(Array.from(h.current.places, (value) => value.id), ["other", "third"]);
        assert.equal(h.current.selected.id, place.id);
        assert.equal(checks().length, 3);
        assert.equal(checks().filter((node) => node.props.style.opacity === 1).length, 1);
        assert.equal(h.map().center.latitude, place.latitude);
        assert.equal(h.map().query, undefined, "切换选中项不重查附近列表");
      }
    } finally { h.cleanup(); }
  });
}

test("value 受控：未接收候选值不改变选中地址；回填、同坐标更新与清空均可生效", () => {
  const h = createPickerHarness({ value: saved });
  try {
    boot(h);
    reply(h);
    h.nodes()
      .find((n) => n.props?.className === "ui-map-picker-place-row")
      .props.bindtap();
    h.render();
    assert.equal(h.changes.at(-1).id, "other");
    assert.equal(h.current.selected.id, "saved");
    assert.equal(h.map().center.latitude, saved.latitude);
    h.map().onRegionChange({ ...other, source: "gesture", zoom: 16 });
    h.render();
    h.map().onSelect({ ...other, source: "gesture", zoom: 16 });
    h.render();
    assert.equal(
      h.map().center.latitude,
      saved.latitude,
      "拒绝受控拖动候选时恢复已接收值",
    );
    h.setOptions({ value: other });
    h.advance();
    assert.equal(h.current.selected.id, "other");
    assert.equal(h.map().center.latitude, other.latitude);
    const id = h.map().query.id;
    h.setOptions({ value: { ...other, address: "同坐标更新地址" } });
    h.advance();
    assert.ok(h.map().query.id > id, "同坐标外部回填也必须结束加载并重新查询");
    h.setOptions({ value: null });
    assert.equal(h.current.selected, null);
    assert.equal(h.map().query, undefined);
    assert.equal(
      h.nodes().find((n) => n.type === "Button" && n.props.accessibilityLabel === "确认").props.disabled,
      true,
    );
  } finally {
    h.cleanup();
  }
});

test("定位中外部回填会取消旧请求，迟到定位与旧附近回包不能覆盖回显值", () => {
  const h = createPickerHarness();
  try {
    h.render();
    h.map().onReady();
    h.render();
    const late = h.locations[0];
    h.setOptions({ value: saved });
    assert.equal(late.active, false);
    result(h, late);
    h.advance();
    assert.equal(h.current.selected.id, "saved");
    assert.equal(h.map().center.latitude, saved.latitude);
    const old = h.map().query.id;
    h.setOptions({ value: other });
    h.map().onPlaces({ requestId: old, places: [saved] });
    h.render();
    assert.equal(h.current.selected.id, "other");
  } finally {
    h.cleanup();
  }
});

test("组件自行处理永不回包：超时取消宿主请求、保留已有地址并允许手选与重试", () => {
  const h = createPickerHarness({ defaultValue: saved, locationTimeout: 100 });
  try {
    boot(h);
    reply(h);
    h.locate();
    h.render();
    const late = h.locations[0];
    h.advance(100);
    assert.equal(h.current.locating, false);
    assert.match(h.current.locationError, /超时/);
    assert.equal(late.active, false);
    assert.equal(h.current.selected.id, "saved");
    result(h, late);
    assert.equal(h.current.savedSelection.id, "saved", "定位超时仍展示之前的有效地址");
    assert.equal(h.current.userLocation, undefined);
    h.map().onSelect({ ...other, zoom: 16, source: "tap" });
    h.render();
    assert.equal(h.current.selected.latitude, other.latitude);
    h.locate();
    h.render();
    result(h);
    assert.equal(h.current.locationInfo.address, "真实定位完整地址");
    assert.equal(h.current.locationError, "");
  } finally {
    h.cleanup();
  }
});

test("过期/低精度结果最多重试一次；有效定位完整保留精度、时间、地址", () => {
  const h = createPickerHarness({
    maxLocationAccuracy: 50,
    maxLocationAge: 1000,
  });
  try {
    h.render();
    h.map().onReady();
    h.render();
    result(h, h.locations[0], { timestamp: h.now - 2000 });
    h.advance(0);
    assert.equal(h.locations.length, 2);
    assert.equal(h.current.locating, true);
    assert.equal(h.current.userLocation, undefined);
    result(h);
    h.advance();
    assert.equal(h.current.locationInfo.accuracy, 10);
    assert.equal(h.current.locationInfo.timestamp, h.now - 500);
    assert.equal(h.current.locationInfo.address, "真实定位完整地址");
    h.locate();
    h.render();
    result(h, h.locations.at(-1), { accuracy: 1000 });
    h.advance(0);
    result(h, h.locations.at(-1), { accuracy: 1000 });
    assert.equal(h.locations.length, 4);
    assert.equal(h.current.locating, false);
    assert.match(h.current.locationError, /精度不足/);
    h.advance(50000);
    assert.equal(h.locations.length, 4);
  } finally {
    h.cleanup();
  }
});

test("重试共享总截止时间；旧回包和退出页面后的回包不会更新定位", () => {
  const h = createPickerHarness({ locationTimeout: 100 });
  try {
    h.render();
    h.map().onReady();
    h.render();
    h.advance(75);
    result(h, h.locations[0], { accuracy: 1000 });
    h.advance(0);
    assert.equal(h.locations.length, 2);
    h.advance(25);
    assert.match(h.current.locationError, /超时/);
    result(h);
    assert.equal(h.current.userLocation, undefined);
    h.locate();
    h.render();
    const late = h.locations.at(-1);
    h.cleanup();
    assert.equal(late.active, false);
    result(h, late);
    assert.equal(h.current.userLocation, undefined);
  } finally {
    h.cleanup();
  }
});

test("坐标回包立即更新地图和蓝点；地址与附近查询并行，地址失败不丢弃坐标", () => {
  const h = createPickerHarness();
  try {
    h.render();
    h.map().onReady();
    h.render();
    h.locations[0].callback({ data: { latitude: 36.69, longitude: 117.15 } });
    h.render();
    assert.equal(h.map().center.latitude, 36.69);
    assert.equal(h.map().userLocation.longitude, 117.15);
    assert.ok(h.map().reverseQuery, "地址尚未返回时已经更新相机和蓝点");
    const reverse = h.map().reverseQuery;
    h.advance();
    reply(h);
    assert.equal(h.current.places[0].id, other.id, "附近地点先到即可显示，不等逆地理");
    assert.equal(h.current.resolvingLocation, true);
    h.map().onAddress({ requestId: reverse.id, center: reverse.center, message: "地址解析失败" });
    h.render();
    assert.equal(h.current.userLocation.latitude, 36.69);
    assert.equal(h.current.locationInfo.accuracy, undefined);
    const texts = h
      .nodes()
      .filter((n) => n.type === "text")
      .flatMap((n) => n.props.children ?? [])
      .join("");
    assert.match(texts, /精度或时间未知/);
    assert.match(texts, /地址暂未解析/);
  } finally {
    h.cleanup();
  }
});

test("定位地址回包只补齐定位行，不再次移动相机、替换真实坐标或重查附近列表", () => {
  const h = createPickerHarness();
  try {
    boot(h);
    const timestamp = h.now;
    result(h, undefined, { address: undefined, timestamp });
    const pending = h.map().reverseQuery;
    h.advance();
    const query = h.map().query;
    h.map().onPlaces({ requestId: query.id, places: [other] });
    h.render();
    assert.equal(h.current.places[0].id, other.id);
    h.map().onAddress({ requestId: pending.id, center: pending.center, result: {
      name: "真实建筑", address: "完整地址", addressComponents: { city: "济南市" },
    } });
    h.render();
    h.advance();
    assert.equal(h.current.selected.id, "current-coordinate");
    assert.equal(h.current.selected.name, "真实建筑");
    assert.equal(h.current.selected.latitude, 36.69);
    assert.equal(h.current.locationInfo.timestamp, timestamp);
    assert.equal(h.current.locationInfo.accuracy, 10);
    assert.equal(h.map().center.latitude, 36.69);
    assert.equal(h.map().query, undefined, "地址补齐不应触发第二次地点请求");
    assert.equal(h.current.places[0].id, "current-coordinate");
    assert.equal(h.current.places[1].id, other.id);
  } finally { h.cleanup(); }
});

test("手选 POI 后迟到的定位地址不能覆盖选中值、相机或附近列表", () => {
  const h = createPickerHarness();
  try {
    boot(h);
    result(h, undefined, { address: undefined });
    const pending = h.map().reverseQuery;
    h.advance();
    reply(h);
    h.current.choose(other);
    h.render();
    h.map().onAddress({ requestId: pending.id, center: pending.center, result: { name: "迟到建筑", address: "迟到地址" } });
    h.render();
    assert.equal(h.current.selected.id, other.id);
    assert.equal(h.map().center.latitude, other.latitude);
    assert.equal(h.current.locationInfo.address, undefined);
  } finally { h.cleanup(); }
});

test("由宿主判断超时时，长时间等待后仍接收定位结果或真实超时", () => {
  const h = createPickerHarness({ locationTimeout: 0 });
  try {
    boot(h);
    h.advance(600_000);
    assert.equal(h.current.locating, true);
    assert.equal(h.current.locationError, "");
    result(h);
    assert.equal(h.current.locationInfo.latitude, 36.69);

    h.current.relocate();
    h.render();
    h.advance(600_000);
    assert.equal(h.current.locationError, "");
    h.locations.at(-1).callback({ error: "Bad state: location_timeout" });
    h.render();
    assert.equal(h.current.locating, false);
    assert.match(h.current.locationError, /定位超时/);
  } finally { h.cleanup(); }
});

test("拒绝无效定位元数据，缺失元数据保持兼容；参数非法时使用安全默认值", () => {
  const policy = pickerLocationPolicy({}),
    now = 1700000000000,
    point = { latitude: 36.69, longitude: 117.15 };
  assert.equal(inspectPickerLocation(point, policy, now), undefined);
  for (const data of [
    { accuracy: NaN },
    { accuracy: -1 },
    { timestamp: Infinity },
    { timestamp: now + 6000 },
  ])
    assert.equal(
      inspectPickerLocation({ ...point, ...data }, policy, now),
      "location_metadata_invalid",
    );
  assert.equal(
    inspectPickerLocation({ ...point, timestamp: now - 60001 }, policy, now),
    "location_stale",
  );
  assert.equal(
    inspectPickerLocation({ ...point, accuracy: 101 }, policy, now),
    "location_inaccurate",
  );
  assert.deepEqual(
    pickerLocationPolicy({
      locationTimeout: -1,
      maxLocationAge: NaN,
      maxLocationAccuracy: 0,
      locationRetryCount: 100,
    }),
    { timeout: 20000, maxAccuracy: 100, maxAge: 60000, retries: 3 },
  );
});

test("受控接收搜索选点只移动标点，不重查或重排已有搜索结果", () => {
  const h = createPickerHarness({ value: saved });
  try {
    boot(h);
    reply(h);
    const search = h.nodes().find((n) => n.type === "Search").props;
    search.onSearch({ value: "医院" });
    h.render();
    const places = [
      other,
      { ...other, id: "third", name: "第三地点", longitude: 117.16 },
    ];
    h.map().onPlaces({ requestId: h.map().query.id, places });
    h.render();
    h.nodes()
      .find((n) => n.props?.className === "ui-map-picker-place-row")
      .props.bindtap();
    h.render();
    h.setOptions({ value: other });
    h.advance(1000);
    assert.equal(h.map().query, undefined);
    assert.equal(h.current.resultKeyword, "医院");
    assert.deepEqual(
      Array.from(h.current.places, (place) => place.id),
      ["other", "third"],
    );
    assert.equal(h.map().center.latitude, other.latitude);
    assert.equal(h.locations.length, 0);
  } finally {
    h.cleanup();
  }
});

test("真实定位置顶并默认选中；更近的 A/B 座和查询失败均不替换定位坐标", () => {
  const h = createPickerHarness();
  try {
    boot(h);
    result(h);
    assert.equal(h.current.selected.id, "current-coordinate");
    assert.equal(h.current.selected.address, "真实定位完整地址");
    h.advance();
    const nearby = [
      { ...other, id: "a", name: "A座", distance: 0 },
      { ...other, id: "b", name: "B座", distance: 1 },
    ];
    h.map().onPlaces({ requestId: h.map().query.id, places: nearby });
    h.render();
    assert.deepEqual(
      Array.from(h.current.places, (p) => p.id),
      ["current-coordinate", "a", "b"],
    );
    assert.equal(h.current.savedSelection, null);
    assert.equal(h.current.selected.latitude, 36.69);
    assert.equal(h.map().center.latitude, 36.69);
    h.nodes()
      .find((n) => n.type === "Button" && n.props.accessibilityLabel === "确认")
      .props.onTap();
    assert.equal(h.confirmed.at(-1).id, "current-coordinate");
    const rows = h
      .nodes()
      .filter((n) => n.props?.className === "ui-map-picker-place-row");
    rows[2].props.bindtap();
    h.render();
    assert.equal(h.current.selected.id, "b");
    assert.deepEqual(
      Array.from(h.current.places, (p) => p.id),
      ["current-coordinate", "a", "b"],
    );
    h.locate();
    h.render();
    result(h);
    h.advance();
    assert.ok(h.map().query, "相同坐标重定位也刷新列表");
    h.map().onPlaces({
      requestId: h.map().query.id,
      places: [],
      message: "查询失败",
    });
    h.render();
    assert.equal(h.current.selected.id, "current-coordinate");
    assert.equal(h.current.places[0].id, "current-coordinate");
  } finally {
    h.cleanup();
  }
});

test("受控定位由父级接收真实坐标，搜索列表不混入当前位置或已选地址", () => {
  const h = createPickerHarness({ value: saved });
  try {
    boot(h);
    h.locate();
    h.render();
    result(h);
    const proposal = h.changes.at(-1);
    assert.equal(proposal.id, "current-coordinate");
    assert.equal(h.current.selected.id, saved.id);
    h.setOptions({ value: proposal });
    h.advance();
    reply(h);
    assert.equal(h.current.selected.id, "current-coordinate");
    assert.equal(h.current.places[0].id, "current-coordinate");
    h.nodes()
      .find((n) => n.type === "Search")
      .props.onSearch({ value: "医院" });
    h.render();
    reply(h);
    assert.deepEqual(
      Array.from(h.current.places, (p) => p.id),
      ["other"],
    );
    assert.equal(h.current.savedSelection, null);
    assert.equal(
      h
        .nodes()
        .some((n) => n.props?.className === "ui-map-picker-location-info"),
      false,
    );
  } finally {
    h.cleanup();
  }
});

test("定位项显示逆地理名称；缺失名称时使用地址，不能借用最近楼栋名称", () => {
  const h = createPickerHarness();
  try {
    boot(h);
    result(h, undefined, { name: "齐鲁软件园大厦B座" });
    h.advance();
    reply(h);
    assert.equal(h.current.selected.name, "齐鲁软件园大厦B座");
    assert.equal(h.current.places[0].name, "齐鲁软件园大厦B座");
    assert.equal(h.current.selected.latitude, 36.69);
    h.locate();
    h.render();
    result(h, undefined, { name: "  " });
    h.advance();
    reply(h);
    assert.equal(h.current.selected.name, "真实定位完整地址");
    assert.equal(h.current.places[0].name, "真实定位完整地址");
    h.locate();
    h.render();
    result(h, undefined, { name: undefined, address: undefined });
    h.advance();
    reply(h);
    assert.equal(h.current.selected.name, "36.69000, 117.15000");
  } finally {
    h.cleanup();
  }
});

test("置顶定位与附近 POI 去重，同名不同楼栋保留，搜索结果不被去重规则影响", () => {
  const h = createPickerHarness();
  try {
    boot(h);
    result(h, undefined, { name: "园区B座", address: "园区B座完整地址" });
    h.advance();
    const duplicate = {
      id: "b",
      name: "园区 B座",
      address: "园区 B座完整地址",
      latitude: 36.69001,
      longitude: 117.15,
    };
    const buildingA = { ...duplicate, id: "a", address: "园区A座完整地址" };
    const far = { ...duplicate, id: "far", latitude: 36.7 };
    const nearby = [duplicate, buildingA, far];
    h.map().onPlaces({ requestId: h.map().query.id, places: nearby });
    h.render();
    assert.deepEqual(
      Array.from(h.current.places, (p) => p.id),
      ["current-coordinate", "a", "far"],
    );
    assert.equal(
      h.current.selected.latitude,
      36.69,
      "合并不能把真实定位改成 POI 坐标",
    );
    h.nodes()
      .find((n) => n.type === "Search")
      .props.onSearch({ value: "B座" });
    h.render();
    h.map().onPlaces({ requestId: h.map().query.id, places: nearby });
    h.render();
    assert.deepEqual(
      Array.from(h.current.places, (p) => p.id),
      ["b", "a", "far"],
    );
    h.locate();
    h.render();
    result(h, undefined, { name: "服务地点名称", poiId: "b" });
    h.advance();
    h.map().onPlaces({ requestId: h.map().query.id, places: nearby });
    h.render();
    assert.deepEqual(
      Array.from(h.current.places, (p) => p.id),
      ["current-coordinate", "a", "far"],
    );
  } finally {
    h.cleanup();
  }
});

test("宿主逆地理候选在组件内匹配楼栋，确认与地图蓝点仍使用真实坐标", () => {
  const h = createPickerHarness();
  try {
    boot(h);
    const latitude = 36.69,
      longitude = 117.15;
    const candidate = (id, name, meters) => ({
      id,
      name,
      latitude: latitude + meters / 111195,
      longitude,
    });
    result(h, undefined, {
      name: "科技园",
      geocoding: {
        pois: [
          candidate("park", "科技园", 100),
          candidate("a", "科技园大厦A座", 70),
          candidate("b", "科技园大厦B座", 6),
        ],
      },
    });
    h.advance();
    h.map().onPlaces({
      requestId: h.map().query.id,
      places: [
        {
          id: "b",
          name: "科技园大厦B座",
          address: "楼栋地址",
          latitude: latitude + 6 / 111195,
          longitude,
        },
      ],
    });
    h.render();
    assert.equal(h.current.selected.name, "科技园大厦B座");
    assert.equal(h.current.locationInfo.poiId, "b");
    assert.equal(h.current.selected.latitude, latitude);
    assert.equal(h.map().userLocation.latitude, latitude);
    assert.equal(h.current.places.length, 1, "匹配到的同一 POI 只显示一次");
    h.nodes()
      .find((n) => n.type === "Button" && n.props.accessibilityLabel === "确认")
      .props.onTap();
    assert.equal(h.confirmed.at(-1).latitude, latitude);
  } finally {
    h.cleanup();
  }
});

const reverseReply = (
  h,
  result = {
    name: "选点道路",
    address: "山东省济南市选点道路",
    addressComponents: {
      province: "山东省",
      city: "济南市",
      district: "历下区",
    },
  },
) => {
  const query = h.map().reverseQuery;
  h.map().onAddress({
    type: "address",
    requestId: query.id,
    center: query.center,
    result,
  });
  h.render();
};
for (const controlled of [false, true]) {
  test(`${controlled ? "受控" : "非受控"}拖动并行逆地理和附近查询，保持中心坐标、蓝点和名称来源，重定位恢复置顶`, () => {
    const h = createPickerHarness(controlled ? { value: null } : {});
    const accept = () => {
      h.render();
      if (controlled) h.setOptions({ value: h.changes.at(-1) });
    };
    try {
      boot(h);
      result(h, undefined, { name: "齐鲁软件园" });
      accept();
      h.advance();
      reply(h);
      assert.equal(h.current.places[0].id, "current-coordinate");
      const center = {
        latitude: 36.691,
        longitude: 117.151,
        zoom: 17,
        source: "gesture",
      };
      for (let i = 0; i < 2; i++) {
        const frameStart = h.frames.length;
        h.map().onSelect(center);
        accept();
        assert.ok(
          h.frames
            .slice(frameStart)
            .filter(
              (frame) =>
                frame.selected?.id === "map-center" && !frame.selected.address,
            )
            .every((frame) => frame.loading),
          "包括受控值 effect 之前的渲染帧，都不能显示未解析坐标",
        );
        assert.equal(h.current.loading, true);
        assert.ok(h.nodes().some((n) => n.type === "Loading"));
        assert.ok(
          !h
            .nodes()
            .some((n) =>
              n.props?.className?.includes("ui-map-picker-place-row"),
            ),
        );
        h.advance(400);
        assert.equal(h.current.loading, true);
        h.advance(100);
        assert.deepEqual(
          JSON.parse(JSON.stringify(h.map().query.center)),
          JSON.parse(JSON.stringify(h.map().reverseQuery.center)),
        );
        reply(h);
        assert.equal(h.current.loading, true, "附近查询不能代替逆地理命名");
        assert.equal(h.current.selected.id, "map-center");
        reverseReply(h);
        accept();
        assert.equal(h.current.loading, false);
        assert.equal(h.current.selected.name, "选点道路");
        assert.equal(h.current.selected.latitude, center.latitude);
        assert.equal(h.current.selected.source, "map");
        assert.equal(h.current.selected.coordinateSystem, "gcj02");
        assert.equal(h.current.selected.addressComponents.city, "济南市");
        assert.deepEqual(
          Array.from(h.current.places, (p) => p.id),
          ["other"],
        );
        assert.equal(h.map().userLocation.latitude, 36.69);
        assert.equal(h.locations.length, 1);
      }
      h.current.relocate();
      h.render();
      result(h, undefined, { name: "齐鲁软件园大厦B座" });
      accept();
      h.advance();
      reply(h);
      assert.equal(h.current.selected.id, "current-coordinate");
      assert.equal(h.current.places[0].name, "齐鲁软件园大厦B座");
    } finally {
      h.cleanup();
    }
  });
}

test("逆地理先返回仍等待列表；连续拖动的旧回包、重复回包和搜索后回包均不得覆盖新结果", () => {
  const h = createPickerHarness();
  try {
    boot(h);
    result(h);
    h.advance();
    reply(h);
    h.map().onSelect({ ...other, source: "gesture", zoom: 17 });
    h.render();
    h.advance();
    const old = h.map().reverseQuery;
    h.map().onSelect({ ...saved, source: "gesture", zoom: 17 });
    h.render();
    h.advance();
    h.map().onAddress({
      requestId: old.id,
      center: old.center,
      result: { name: "旧地点", address: "旧地址" },
    });
    h.render();
    assert.equal(h.current.selected.id, "map-center");
    reverseReply(h, { name: "新道路", address: "新道路地址" });
    assert.equal(h.current.loading, true);
    reply(h);
    assert.equal(h.current.loading, false);
    assert.equal(h.current.selected.name, "新道路");
    h.map().onSelect({ ...other, source: "gesture", zoom: 17 });
    h.render();
    h.advance();
    const pending = h.map().reverseQuery;
    h.current.request("医院", other);
    h.render();
    reply(h);
    h.map().onAddress({
      requestId: pending.id,
      center: pending.center,
      result: { name: "旧道路", address: "旧道路地址" },
    });
    h.render();
    assert.equal(h.current.selected, null);
    h.current.choose(other);
    h.render();
    h.advance();
    assert.equal(h.map().query, undefined);
    assert.equal(h.current.selected.source, "poi");
    assert.equal(h.current.selected.poiCoordinate.latitude, other.latitude);
  } finally {
    h.cleanup();
  }
});

test("拒绝定位后仍可围绕业务指定中心搜索并选址，不伪造真实位置", () => {
  const h = createPickerHarness({
    searchCenter: { latitude: 31.23, longitude: 121.47 },
  });
  try {
    boot(h);
    h.locations[0].callback({ error: "location_permission_denied" });
    h.render();
    h.current.request("医院", h.current.browse);
    h.render();
    assert.equal(h.map().query.center.latitude, 31.23);
    assert.equal(h.map().userLocation, undefined);
    reply(h);
    assert.equal(h.current.places.length, 1);
    h.current.choose(other);
    h.render();
    assert.equal(h.current.selected.source, "poi");
  } finally {
    h.cleanup();
  }
});

test("查询和地址解析超时作废旧请求；可单独重试且迟到结果不清除提示", () => {
  const h = createPickerHarness({ queryTimeout: 1000 });
  try {
    boot(h);
    result(h);
    h.advance();
    const old = h.map().query.id;
    h.advance(1001);
    assert.match(h.current.queryError, /超时/);
    h.map().onPlaces({ requestId: old, places: [other] });
    h.render();
    assert.match(h.current.queryError, /超时/);
    h.current.retryQuery();
    h.render();
    reply(h);
    assert.equal(h.current.queryError, "");
    h.map().onSelect({ ...other, source: "gesture", zoom: 17 });
    h.render();
    h.advance();
    const reverse = h.map().reverseQuery;
    reply(h);
    h.advance(1001);
    assert.match(h.current.addressError, /超时/);
    assert.equal(h.current.loading, false);
    h.map().onAddress({
      requestId: reverse.id,
      center: reverse.center,
      result: { name: "迟到", address: "迟到地址" },
    });
    h.render();
    assert.match(h.current.addressError, /超时/);
    h.current.retryAddress();
    h.render();
    reverseReply(h);
    assert.equal(h.current.addressError, "");
    assert.equal(h.current.selected.name, "选点道路");
  } finally {
    h.cleanup();
  }
});

test("分页追加去重、保留选中项与顺序，失败可重试，重复或旧页回包不再追加", () => {
  const h = createPickerHarness({ pageSize: 2 });
  try {
    boot(h);
    result(h);
    h.advance();
    h.current.request("医院", h.current.browse);
    h.render();
    h.map().onPlaces({
      requestId: h.map().query.id,
      places: [saved, other],
      page: 1,
      total: 3,
      hasMore: true,
    });
    h.render();
    h.current.choose(saved);
    h.render();
    const selected = h.current.selected;
    h.current.loadMore();
    h.render();
    assert.equal(h.map().query.page, 2);
    assert.equal(h.current.loadingMore, true);
    assert.equal(h.current.places.length, 2);
    const old = h.map().query.id;
    h.map().onPlaces({ requestId: old, places: [], message: "断网" });
    h.render();
    assert.equal(h.current.places.length, 2);
    h.current.retryQuery();
    h.render();
    const next = { ...other, id: "third", name: "第三地点" };
    h.map().onPlaces({
      requestId: h.map().query.id,
      places: [other, next],
      page: 2,
      total: 3,
      hasMore: false,
    });
    h.render();
    assert.deepEqual(
      Array.from(h.current.places, (p) => p.id),
      ["saved", "other", "third"],
    );
    assert.equal(h.current.selected, selected);
    assert.equal(h.current.hasMore, false);
    h.map().onPlaces({ requestId: old, places: [{ ...other, id: "late" }] });
    h.render();
    assert.equal(h.current.places.length, 3);
  } finally {
    h.cleanup();
  }
});

test("位置详情加载阶段隐藏坐标地址卡，逆地理失败不借用附近地点名称", () => {
  const h = createPickerHarness({ variant: "location" });
  try {
    boot(h);
    result(h);
    h.advance();
    reply(h);
    h.map().onSelect({ ...other, source: "gesture", zoom: 17 });
    h.render();
    assert.ok(
      !h
        .nodes()
        .some((n) => n.props?.className === "ui-map-picker-address-card"),
    );
    h.advance();
    reply(h);
    const pending = h.map().reverseQuery;
    h.map().onAddress({
      requestId: pending.id,
      center: pending.center,
      message: "解析失败",
    });
    h.render();
    assert.equal(h.current.selected.id, "map-center");
    assert.notEqual(h.current.selected.name, other.name);
    assert.match(h.current.addressError, /失败/);
  } finally {
    h.cleanup();
  }
});

for (const controlled of [false, true]) {
  for (const source of [undefined, "poi", "map", "saved"]) {
    test(`${controlled ? "受控" : "非受控"}已有地址重新打开按实际地点去重：${source ?? "旧版无来源"}，业务/逆地理/搜索 ID 不同仍只显示一条`, () => {
      const selected = {
        ...saved,
        id: "business-record",
        poiId: "reverse-id",
        ...(source ? { source } : {}),
      };
      const h = createPickerHarness(
        controlled ? { value: selected } : { defaultValue: selected },
      );
      try {
        boot(h);
        const duplicate = {
          ...saved,
          id: "search-id",
          latitude: saved.latitude + 0.000001,
          distance: 0,
        };
        const branch = {
          ...saved,
          id: "other-branch",
          address: "另一门店地址",
          latitude: saved.latitude + 0.001,
          distance: 100,
        };
        h.map().onPlaces({
          requestId: h.map().query.id,
          places: [duplicate, branch, other],
          hasMore: false,
        });
        h.render();
        assert.equal(h.locations.length, 0, "已有地址不再次设备定位");
        assert.equal(h.current.savedSelection.id, selected.id);
        assert.deepEqual(
          Array.from(h.current.places, (p) => p.id),
          ["other-branch", "other"],
        );
        const rows = h
          .nodes()
          .filter((n) =>
            n.props?.className?.includes("ui-map-picker-place-row"),
          );
        assert.equal(
          rows.length,
          3,
          "已选一条和两个不同地点，同名不同门店必须保留",
        );
        h.nodes()
          .find((n) => n.type === "Button" && n.props.accessibilityLabel === "确认")
          .props.onTap();
        assert.equal(
          h.confirmed.at(-1).latitude,
          selected.latitude,
          "去重不修改已选坐标",
        );
        h.current.request("原已选地址", selected);
        h.render();
        h.map().onPlaces({
          requestId: h.map().query.id,
          places: [duplicate, branch],
          hasMore: false,
        });
        h.render();
        assert.deepEqual(
          Array.from(h.current.places, (p) => p.id),
          ["search-id", "other-branch"],
          "关键词结果保留原顺序与内容",
        );
      } finally {
        h.cleanup();
      }
    });
  }
}
