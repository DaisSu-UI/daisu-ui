import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const code = ts.transpileModule(
  readFileSync(
    new URL("../apps/demo/web/mapLocation.ts", import.meta.url),
    "utf8",
  ),
  {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;
const { locateInBrowser, toAMapCoordinate } = await import(
  `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`
);
test("浏览器定位保留原始精度和时间，按转换后的 GCJ-02 坐标解析地址；地址失败仍返回坐标", async () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const position = {
    coords: { latitude: 36.67, longitude: 117.13, accuracy: 34.5 },
    timestamp: 1700000000000,
  };
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      geolocation: { getCurrentPosition: (success) => success(position) },
    },
  });
  try {
    let requested;
    const result = await new Promise((resolve) =>
      locateInBrowser(resolve, async (point) => {
        requested = point;
        return "真实定位完整地址";
      }),
    );
    const expected = toAMapCoordinate(
      position.coords.latitude,
      position.coords.longitude,
    );
    assert.equal(requested.latitude, expected.latitude);
    assert.equal(requested.longitude, expected.longitude);
    assert.equal(result.data.address, "真实定位完整地址");
    assert.equal(result.data.accuracy, 34.5);
    assert.equal(result.data.timestamp, position.timestamp);
    const named = await new Promise((resolve) =>
      locateInBrowser(resolve, async () => ({
        name: "真实地点名称",
        address: "真实完整地址",
      })),
    );
    assert.equal(named.data.name, "真实地点名称");
    assert.equal(named.data.address, "真实完整地址");
    assert.equal(named.data.latitude, expected.latitude);
    const failed = await new Promise((resolve) =>
      locateInBrowser(resolve, async () => {
        throw Error("offline");
      }),
    );
    assert.equal(failed.data.latitude, expected.latitude);
    assert.equal(failed.error, undefined);
    assert.equal(failed.data.address, undefined);
  } finally {
    if (previous) Object.defineProperty(globalThis, "navigator", previous);
    else delete globalThis.navigator;
  }
});

test("浏览器定位取消会 clearWatch；权限/定位迟到回调和地址解析迟到结果不再回传", async () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  let success,
    stopped = [],
    delivered = [],
    resolveAddress;
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      geolocation: {
        watchPosition: (callback) => {
          success = callback;
          return 7;
        },
        clearWatch: (id) => stopped.push(id),
      },
    },
  });
  try {
    const cancel = locateInBrowser((value) => delivered.push(value));
    cancel();
    await success({
      coords: { latitude: 36.67, longitude: 117.13, accuracy: 10 },
      timestamp: 1700000000000,
    });
    assert.deepEqual(stopped, [7]);
    assert.equal(delivered.length, 0);
    const second = locateInBrowser(
      (value) => delivered.push(value),
      () => new Promise((resolve) => (resolveAddress = resolve)),
    );
    const pending = success({
      coords: { latitude: 36.67, longitude: 117.13, accuracy: 10 },
      timestamp: 1700000000000,
    });
    second();
    resolveAddress({ name: "迟到地点", address: "迟到地址" });
    await pending;
    assert.equal(delivered.length, 0);
    assert.deepEqual(stopped, [7, 7]);
  } finally {
    if (previous) Object.defineProperty(globalThis, "navigator", previous);
    else delete globalThis.navigator;
  }
});
