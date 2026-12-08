import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { transformReactLynxSync } from '@lynx-js/react/transform';

// 执行真正的编译器和 worklet 反序列化，避免 identity mock 掩盖循环捕获/无效 RAF 回调。
const require = createRequire(import.meta.url);
const reactRoot = new URL('./', pathToFileURL(require.resolve('@lynx-js/react/package.json')));
const { initWorklet } = await import(new URL('runtime/lib/worklet-runtime/workletRuntime.js', reactRoot));
const filename = 'packages/daisu-ui/src/PagedListMotion.tsx';
const source = readFileSync(new URL(`../${filename}`, import.meta.url), 'utf8');
const globals = ['__DEV__', 'SystemInfo', 'lynxWorkletImpl', 'registerWorklet', 'registerWorkletInternal', 'runWorklet', 'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout'];
const saved = new Map(globals.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
const originalNow = Date.now;
afterEach(() => {
  Date.now = originalNow;
  for (const [key, descriptor] of saved) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else delete globalThis[key];
  }
});

function evaluate(code, modules) {
  const output = ts.transpileModule(code, { compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
    jsx: ts.JsxEmit.ReactJSX, jsxImportSource: '@lynx-js/react',
  } }).outputText;
  const exports = {};
  new Function('exports', 'require', output)(exports, name => {
    assert.ok(name in modules, `缺少测试依赖 ${name}`);
    return modules[name];
  });
  return exports;
}

function setup(useRaf = true, input = source) {
  globalThis.__DEV__ = false;
  globalThis.SystemInfo = { platform: 'web', lynxSdkVersion: '4.0.0' };
  initWorklet();
  let refId = 0, jsId = 0, frameId = 0, clock = 1000;
  const background = new Map(), effects = [], cleanups = [], frames = new Map(), transforms = [], schedulerKinds = [];
  Date.now = () => clock;
  const enqueue = kind => callback => {
    assert.equal(typeof callback, 'function', `${kind} 必须收到实际函数`);
    schedulerKinds.push(kind);
    frames.set(++frameId, callback);
    return frameId;
  };
  globalThis.requestAnimationFrame = enqueue('raf');
  globalThis.setTimeout = enqueue('timer');
  globalThis.cancelAnimationFrame = globalThis.clearTimeout = id => frames.delete(id);
  const react = {
    loadWorkletRuntime: () => true,
    transformToWorklet: fn => { background.set(++jsId, fn); return { _jsFnId: jsId }; },
    runOnBackground: handle => (...args) => background.get(handle._jsFnId)(...args),
    runOnMainThread: handle => (...args) => globalThis.runWorklet(structuredClone(handle), args),
    useRef: current => ({ current }),
    useMainThreadRef: current => {
      const id = ++refId;
      lynxWorkletImpl._refImpl._workletRefMap[id] = { current };
      return { _wvid: id };
    },
    useEffect: fn => effects.push(fn),
    useImperativeHandle: (ref, create) => { ref.current = create(); },
  };
  const gesture = {};
  for (const name of ['onBegin', 'onUpdate', 'onEnd', 'onTouchesCancel']) gesture[name] = () => gesture;
  const result = transformReactLynxSync(input, {
    filename, pluginName: 'paged-list-regression', sourcemap: false,
    cssScope: false, snapshot: false, shake: false, compat: false,
    refresh: false, defineDCE: false, directiveDCE: false,
    worklet: { filename, target: 'MIXED', runtimePkg: '@lynx-js/react' },
    syntaxConfig: JSON.stringify({ syntax: 'typescript', tsx: true }),
  });
  assert.deepEqual(result.errors, []);
  const model = evaluate(readFileSync(new URL('../packages/daisu-ui/src/pagedListMotionModel.ts', import.meta.url), 'utf8'), {});
  const { MtsPagedList } = evaluate(result.code, {
    '@lynx-js/react': react,
    '@lynx-js/react/jsx-runtime': { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) },
    '@lynx-js/gesture-runtime': { NativeGesture: class {}, useGesture: () => gesture, Gesture: { Simultaneous: () => ({}) } },
    './PagedList.js': { pagedListAttributes: () => ({}) },
    './usePagedListHandle.js': { usePagedListHandle: () => ({ methods: { scrollTo() {} } }) },
    './pagedListMotionModel.js': model,
  });
  const listRef = { current: null };
  const state = { listRef, pending: { current: false }, refreshEnabled: true, enableScroll: true, bounces: true,
    refreshThreshold: 50, scrollOrientation: 'vertical', scrollEventThrottle: 200,
    bounceOptions: { validAnimationVersion: useRaf }, headerOffset() {},
    startRefresh() { state.pending.current = true; } };
  MtsPagedList({ state, header: null, footer: null });
  for (const effect of effects) { const cleanup = effect(); if (cleanup) cleanups.push(cleanup); }
  // 使用真实 ref map 观察 MTS 的最终样式，既不改序列化上下文也不替换帧函数。
  lynxWorkletImpl._refImpl._workletRefMap[1].current.list = { setStyleProperty: (_key, value) => transforms.push(value) };
  const flush = () => {
    let count = 0;
    while (frames.size) {
      assert.ok(count++ < 150, '帧循环必须停止');
      clock += 16;
      const callbacks = [...frames.values()]; frames.clear();
      for (const callback of callbacks) callback(clock);
    }
  };
  return { listRef, state, flush, frames, transforms, schedulerKinds, dispose: () => cleanups.forEach(fn => fn()) };
}

for (const useRaf of [true, false]) test(`编译后的 MTS ${useRaf ? 'RAF' : 'timer'} 连续刷新与结束回弹正常`, () => {
  const s = setup(useRaf);
  assert.equal(s.frames.size, 0);
  for (let index = 0; index < 3; index++) {
    s.listRef.current.startRefresh(); s.flush();
    assert.equal(s.transforms.at(-1), 'translateY(50px)');
    s.state.pending.current = false;
    s.listRef.current.finishRefresh(); s.flush();
    assert.equal(s.transforms.at(-1), 'translateY(0px)');
  }
  assert.ok(s.schedulerKinds.length > 0);
  assert.ok(s.schedulerKinds.every(kind => kind === (useRaf ? 'raf' : 'timer')));
  s.listRef.current.startRefresh();
  assert.ok(s.frames.size > 0);
  s.dispose();
  assert.equal(s.frames.size, 0);
});
