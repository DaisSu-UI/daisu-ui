import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';
import ts from 'typescript';

function load(path, globals = {}, modules = {}) {
  const output = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, jsxImportSource: '@lynx-js/react' },
  }).outputText;
  const context = createContext({ exports: {}, require: name => {
    assert.ok(name in modules, name);
    return modules[name];
  }, ...globals });
  runInContext(output, context);
  return context.exports;
}
const plain = value => JSON.parse(JSON.stringify(value));
const path = '../packages/daisu-ui/src/haptics.ts';

test('真实适配器严格透传类型和状态，缺少能力或异常不拒绝Promise', async () => {
  const model = load(path);
  const calls = [];
  const adapter = model.createHapticAdapter(async (method, args) => {
    calls.push([method, args.type]);
    return { status: 'triggered' };
  });
  for (const type of ['selection', 'light', 'medium', 'heavy']) {
    assert.equal((await model.triggerHapticFeedback(adapter, type, { minInterval: 0 })).status, 'triggered');
    assert.deepEqual(calls.at(-1), ['device.haptic', type]);
  }
  assert.equal((await model.triggerHapticFeedback(undefined)).status, 'unsupported');
  assert.equal((await model.triggerHapticFeedback(null)).status, 'disabled');
  assert.equal((await model.triggerHapticFeedback(adapter, 'light', { enabled: false })).status, 'disabled');
  assert.equal((await model.createHapticAdapter(async () => true).trigger('light')).status, 'failed');
  assert.equal((await model.createHapticAdapter(async () => { throw Error('old host'); }).trigger('light')).status, 'unsupported');
  for (const status of ['disabled', 'throttled', 'unsupported', 'failed']) {
    assert.equal((await model.createHapticAdapter(async () => ({ status })).trigger('light')).status, status);
  }
  assert.equal((await model.triggerHapticFeedback({ trigger() { throw Error('native failure'); } })).status, 'failed');
});

test('适配器共享节流、边界恢复和非法类型防护，不产生尾部补震', async () => {
  let now = 1000, calls = 0;
  const model = load(path, { Date: { now: () => now } });
  const adapter = { trigger() { calls++; return { status: 'triggered' }; } };
  assert.equal((await model.triggerHapticFeedback(adapter)).status, 'triggered');
  now += 79;
  assert.equal((await model.triggerHapticFeedback(adapter, 'heavy')).status, 'throttled');
  now++;
  assert.equal((await model.triggerHapticFeedback(adapter, 'medium')).status, 'triggered');
  assert.equal((await model.triggerHapticFeedback(adapter, 'invalid')).status, 'failed');
  assert.equal(calls, 2);
});

test('浏览器惰性探测，缺失或拒绝返回unsupported，保留原生navigator接收者', async () => {
  const navigator = {};
  const model = load(path, { navigator });
  const adapter = model.createBrowserHapticAdapter();
  assert.equal((await adapter.trigger('light')).status, 'unsupported');
  const durations = [];
  navigator.vibrate = function (duration) { assert.equal(this, navigator); durations.push(duration); return true; };
  for (const type of ['selection', 'light', 'medium', 'heavy']) assert.equal((await adapter.trigger(type)).status, 'triggered');
  assert.deepEqual(durations, [10, 15, 25, 40]);
  navigator.vibrate = () => false;
  assert.equal((await adapter.trigger('light')).status, 'unsupported');
  navigator.vibrate = () => { throw Error('denied'); };
  assert.equal((await adapter.trigger('light')).status, 'failed');
});

test('hook遵守全局关闭和作用域间隔，不在读取配置时执行副作用', async () => {
  const model = load(path);
  let calls = 0;
  const config = { hapticAdapter: { trigger() { calls++; return { status: 'triggered' }; } }, hapticFeedback: { enabled: false, minInterval: 0 } };
  const hooks = load('../packages/daisu-ui/src/useHapticFeedback.ts', {}, {
    '@lynx-js/react': { useCallback: fn => fn, useRef: current => ({ current }) },
    './configContext.js': { useConfigProvider: () => config },
    './haptics.js': model,
  });
  const feedback = hooks.useHapticFeedback({ enabled: true });
  assert.equal(calls, 0);
  assert.equal((await feedback('light')).status, 'disabled');
  config.hapticFeedback.enabled = true;
  assert.equal((await hooks.useHapticFeedback()('selection')).status, 'triggered');
  assert.equal((await hooks.useHapticFeedback({ enabled: false })('light')).status, 'disabled');
  assert.equal(calls, 1);
});

test('Demo原生请求按ID回复，错误/销毁释放监听和定时器，销毁后不再发送', async () => {
  const model = load(path);
  const listeners = new Map(), posts = [];
  const emitter = { addListener: (event, fn) => listeners.set(event, fn), removeListener: event => listeners.delete(event) };
  const demo = load('../apps/demo/src/lib/haptics.ts', {
    lynx: { getJSModule: () => emitter }, setTimeout, clearTimeout,
    NativeModules: { FlutterBridge: { postMessage: (channel, data) => posts.push([channel, JSON.parse(data)]) } },
  }, { '@daisu-ui/ui': model });
  const connection = demo.createDemoHaptics(false);
  const result = connection.adapter.trigger('light');
  const [channel, request] = posts[0];
  assert.equal(channel, 'host');
  assert.equal(request.method, 'device.haptic');
  assert.deepEqual(plain(request.args), { type: 'light' });
  listeners.get('host.response')({ requestId: 'other', data: { status: 'failed' } });
  assert.equal(listeners.size, 1);
  listeners.get('host.response')({ requestId: request.requestId, data: { status: 'disabled' } });
  assert.equal((await result).status, 'disabled');
  assert.equal(listeners.size, 0);
  const pending = connection.adapter.trigger('heavy');
  connection.dispose();
  assert.equal((await pending).status, 'disabled');
  assert.equal(listeners.size, 0);
  assert.equal((await connection.adapter.trigger('light')).status, 'disabled');
  assert.equal(posts.length, 2);
});

test('真实Slider控制器只在有效步进时反馈，公开开关/类型生效且不影响onChange', () => {
  const haptics = load(path), sliderModel = load('../packages/daisu-ui/src/sliderModel.ts');
  const feedback = [], changes = [];
  const adapter = { trigger(type) { feedback.push(type); return { status: 'triggered' }; } };
  const { SliderRoot } = load('../packages/daisu-ui/src/primitives/Slider.tsx', {}, {
    '@lynx-js/react': { useContext: () => undefined, useEffect() {}, useRef: current => ({ current }), useState: initial => [initial, () => {}] },
    '@lynx-js/react/jsx-runtime': { jsx: (type, props) => ({ type, props }) },
    './state.js': { PartStateProvider() {}, controllerPartState: value => value },
    './parts.js': { createViewPart: () => () => {}, createTextPart: () => () => {} },
    '../useDragEvents.js': { useDragEvents: () => ({}) },
    '../useFrameTask.js': { useFrameTask: () => ({ cancel() {} }) },
    '../useLocale.js': { useLocale: () => ({ t: key => key }) },
    '../formContext.js': { FormFieldContext: {} },
    '../sliderModel.js': sliderModel,
    '../useHapticFeedback.js': { useHapticFeedback: options => type => haptics.triggerHapticFeedback(adapter, type, { ...options, minInterval: 0 }) },
  });
  function state(props) {
    let captured;
    SliderRoot({ max: 10, step: 10, onChange: value => changes.push(value), ...props, render: value => { captured = value; return null; } });
    return captured;
  }
  const enabled = state({ hapticFeedbackType: 'heavy' });
  assert.deepEqual(feedback, []);
  const increment = { detail: { name: 'increment' } };
  enabled.handleSliderThumbAccessibilityaction(0)(increment);
  enabled.handleSliderThumbAccessibilityaction(0)(increment);
  assert.deepEqual(feedback, ['heavy']);
  assert.deepEqual(changes, [10]);
  state({ enableHapticFeedback: false }).handleSliderThumbAccessibilityaction(0)(increment);
  state({ disabled: true }).handleSliderThumbAccessibilityaction(0)(increment);
  state({ value: 10 }).handleSliderThumbAccessibilityaction(0)(increment);
  assert.deepEqual(feedback, ['heavy']);
  assert.deepEqual(changes, [10, 10]);
});

test('真实Switch组合仅在校验通过后反馈，拒绝/异常/禁用/加载/局部关闭不反馈', async () => {
  const model = load(path), feedback = [], changes = [];
  const adapter = { trigger(type) { feedback.push(type); return { status: 'triggered' }; } };
  const react = {
    createContext: () => ({ Provider() {} }), useContext: () => undefined, useEffect() {},
    useRef: current => ({ current }), useState: initial => [initial, () => {}],
  };
  const jsx = { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
  const primitive = load('../packages/daisu-ui/src/primitives/Switch.tsx', {}, {
    '@lynx-js/react': react, '@lynx-js/react/jsx-runtime': jsx,
    './state.js': { PartStateProvider() {} },
    '../usePressState.js': { usePressState: () => ({ events: {}, pressed: false, start() {}, end() {} }) },
    '../useHorizontalDrag.js': { useHorizontalDrag: () => ({ gestures: {} }) },
  });
  const { Switch } = load('../packages/daisu-ui/src/Switch.tsx', {}, {
    '@lynx-js/react': react, '@lynx-js/react/jsx-runtime': jsx,
    './useLocale.js': { useLocale: () => ({ t: key => key }) },
    './formContext.js': { FormFieldContext: {} }, './Icon.js': { Icon() {} }, './Loading.js': { Loading() {} },
    './loadingModel.js': { loadingDimension: size => `${size}px` },
    './primitives/Switch.js': primitive, './GlassSurface.js': { GlassBackdrop() {} },
    './useHapticFeedback.js': { useHapticFeedback: options => type => model.triggerHapticFeedback(adapter, type, { ...options, minInterval: 0 }) },
  });
  function controller(props = {}) {
    const node = Switch({ onChange: event => changes.push(event.value), ...props });
    return node.type(node.props).props.value;
  }
  let resolve;
  const guarded = controller({ beforeChange: () => new Promise(done => { resolve = done; }), hapticFeedbackType: 'light' });
  assert.deepEqual(feedback, []);
  const pending = guarded.toggle();
  await guarded.toggle(); // busy去重，不重复申请或反馈。
  assert.deepEqual(feedback, []);
  resolve(true);
  await pending;
  assert.deepEqual(feedback, ['light']);
  assert.deepEqual(changes, [true]);
  for (const props of [{ beforeChange: () => false }, { beforeChange: () => Promise.reject(Error('denied')) }, { disabled: true }, { loading: true }]) {
    await controller(props).toggle();
  }
  assert.deepEqual(feedback, ['light']);
  assert.deepEqual(changes, [true]);
  await controller({ enableHapticFeedback: false }).toggle();
  assert.deepEqual(feedback, ['light']);
  assert.deepEqual(changes, [true, true]);
});
