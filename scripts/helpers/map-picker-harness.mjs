import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import vm from "node:vm";
import { normalizeMapConfig } from "../../packages/daisu-ui/dist/nativeElementModel.js";
import * as pickerModel from "../../packages/daisu-ui/dist/mapPickerModel.js";
import * as mapAddress from "../../packages/daisu-ui/dist/mapAddress.js";
import * as locationMatch from "../../packages/daisu-ui/dist/mapLocationMatch.js";
export function createPickerHarness(initialOptions = {}) {
  const state = [],
    refs = [],
    effects = [],
    timers = new Map(),
    locations = [];
  let cursor = 0,
    dirty = false,
    now = 1700000000000,
    timerId = 0,
    tree,
    current;
  const hooks = {
    useState(initial) {
      const index = cursor++;
      if (!(index in state)) state[index] = initial;
      return [
        state[index],
        (value) => {
          const next =
            typeof value === "function" ? value(state[index]) : value;
          if (!Object.is(state[index], next)) {
            state[index] = next;
            dirty = true;
          }
        },
      ];
    },
    useRef(initial) {
      const index = cursor++;
      return (refs[index] ??= { current: initial });
    },
    useEffect(run, deps) {
      const index = cursor++,
        previous = effects[index];
      if (
        !previous ||
        deps.some((value, i) => !Object.is(previous.deps[i], value))
      ) {
        effects[index] = {
          deps,
          run,
          cleanup: previous?.cleanup,
          pending: true,
        };
      }
    },
    useInitData: () => ({}),
  };
  const jsx = (type, props) => ({ type, props });
  const source = readFileSync(
    new URL(
      "../../packages/daisu-ui/src/primitives/MapPicker.tsx",
      import.meta.url,
    ),
    "utf8",
  );
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const module = { exports: {} };
  const imports = {
    "@lynx-js/react": hooks,
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "fragment" },
    "../configContext.js": {
      useConfigProvider: () => ({ environment: {}, theme: "light" }),
    },
    "../nativeElementModel.js": {
      normalizeMapConfig,
      validCoordinate: (value) =>
        Number.isFinite(value.latitude) && Number.isFinite(value.longitude),
    },
    "../mapPickerModel.js": pickerModel,
    "../mapAddress.js": mapAddress,
    "../mapPickerLocale.js": {
      useMapPickerText: () => ({ text: (value) => value }),
    },
  };
  const viewModule = { exports: {} };
  const viewCode = ts.transpileModule(
    readFileSync(
      new URL("../../packages/daisu-ui/src/MapPicker.tsx", import.meta.url),
      "utf8",
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    },
  ).outputText;
  vm.runInNewContext(viewCode + "\nexports.renderPicker=MapPickerContent;", {
    exports: viewModule.exports,
    require: (name) =>
      name === "react/jsx-runtime"
        ? imports[name]
        : name === "./themeColor.js"
          ? { useThemeColor: () => "#f86100" }
        : Object.fromEntries(
            ["Button", "Icon", "FloatingPanel", "Loading", "MapView", "Search"].map(
              (name) => [name, name],
            ),
          ),
  });
  let pickerOptions = { ...initialOptions };
  const changes = [],
    confirmed = [],
    frames = [];
  const requestLocation = (callback) => {
    const request = { callback, active: true };
    locations.push(request);
    return () => {
      request.active = false;
    };
  };
  const runtime = {
    setTimeout: (callback, delay) => {
      const id = ++timerId;
      timers.set(id, { callback, due: now + delay });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    Date: class extends Date {
      static now() {
        return now;
      }
    },
  };
  const locationModule = { exports: {} };
  const locationCode = ts.transpileModule(
    readFileSync(
      new URL(
        "../../packages/daisu-ui/src/mapPickerLocation.ts",
        import.meta.url,
      ),
      "utf8",
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText;
  vm.runInNewContext(locationCode, {
    ...runtime,
    exports: locationModule.exports,
    require: (name) => {
      assert.equal(name, "./mapLocationMatch.js");
      return locationMatch;
    },
  });
  imports["../mapPickerLocation.js"] = locationModule.exports;
  vm.runInNewContext(code, {
    ...runtime,
    exports: module.exports,
    require: (name) => {
      assert.ok(imports[name], name);
      return imports[name];
    },
  });
  const render = () => {
    let pass = 0;
    do {
      assert.ok(pass++ < 15, "页面状态不应循环更新");
      dirty = false;
      cursor = 0;
      tree = module.exports.MapPickerRoot({
        requestLocation,
        ...pickerOptions,
        onChange: (event) => changes.push(event.place),
        onConfirm: (event) => confirmed.push(event.place),
        render: (state) => {
          current = state;
          const tree = viewModule.exports.renderPicker(state);
          frames.push({ selected: state.selected, loading: state.loading });
          return tree;
        },
      });
      for (const effect of effects.filter(Boolean))
        if (effect.pending) {
          effect.pending = false;
          effect.cleanup?.();
          effect.cleanup = effect.run();
        }
    } while (dirty);
  };
  const nodes = () => {
    const result = [];
    const visit = (node) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) {
        node.forEach(visit);
        return;
      }
      result.push(node);
      visit(node.props?.children);
    };
    visit(tree);
    return result;
  };
  const map = () => nodes().find((node) => node.type === "MapView").props;
  const locate = () =>
    nodes()
      .find((node) => node.type === "Button" && node.props.accessibilityLabel === "重新定位到我的位置")
      .props.onTap();
  const advance = (duration = 500) => {
    const target = now + duration;
    let runs = 0;
    for (;;) {
      const next = [...timers]
        .filter(([, timer]) => timer.due <= target)
        .sort((a, b) => a[1].due - b[1].due)[0];
      if (!next) break;
      assert.ok(runs++ < 100, "定时器不得无限重试");
      now = next[1].due;
      timers.delete(next[0]);
      next[1].callback();
      render();
    }
    now = target;
    render();
  };
  return {
    render,
    nodes,
    map,
    locate,
    advance,
    locations,
    changes,
    confirmed,
    frames,
    get current() {
      return current;
    },
    get now() {
      return now;
    },
    setOptions(next) {
      pickerOptions = { ...pickerOptions, ...next };
      render();
    },
    cleanup() {
      for (const effect of effects.filter(Boolean)) effect.cleanup?.();
    },
  };
}
