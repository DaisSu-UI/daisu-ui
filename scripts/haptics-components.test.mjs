import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import ts from 'typescript';

// Execute authored controllers and the real haptic hook/adapter. Geometry and React
// scheduling are isolated; these checks do not claim native gesture/hardware coverage.
const sourceRoot = fileURLToPath(new URL('../packages/daisu-ui/src/', import.meta.url));
const compiled = new Map();
function runtime() {
  let active;
  const feedback = [], changes = [], cache = new Map();
  const field = { value: undefined };
  const config = { environment: { fontScale: 1, viewportWidth: 375 },
    hapticFeedback: { enabled: true, minInterval: 0 },
    hapticAdapter: { trigger(type) { feedback.push(type); return { status: 'triggered' }; } } };
  const slot = initial => {
    const index = active.cursor++;
    if (!(index in active.slots)) active.slots[index] = initial();
    return active.slots[index];
  };
  const memo = (fn, deps) => {
    const state = slot(() => ({ deps: undefined }));
    if (!state.deps || !deps || deps.some((value, i) => !Object.is(value, state.deps[i]))) {
      state.deps = deps; state.value = fn();
    }
    return state.value;
  };
  const react = {
    createContext: value => ({ value, Provider: 'ContextProvider' }),
    useContext: context => context?.value,
    useRef: current => slot(() => ({ current })),
    useState: value => {
      const owner = active, state = slot(() => ({ value: typeof value === 'function' ? value() : value }));
      return [state.value, next => { state.value = typeof next === 'function' ? next(state.value) : next; owner.dirty = true; }];
    },
    useMemo: memo, useCallback: (fn, deps) => memo(() => fn, deps),
    useEffect: () => { slot(() => ({})); },
    useImperativeHandle: (ref, fn) => { if (ref) ref.current = fn(); },
    forwardRef: fn => fn,
  };
  const jsx = { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
  const mocks = {
    '@lynx-js/react': react, '@lynx-js/react/jsx-runtime': jsx,
    '@lynx-js/lynx-ui': { List: 'OfficialList' },
    'parts.js': Object.fromEntries(['createViewPart', 'createScrollPart', 'createTextPart', 'createImagePart', 'createSvgPart'].map(key => [key, name => name])),
    'state.js': { PartStateProvider: 'PartStateProvider', controllerPartState: value => value },
    'formContext.js': { FormFieldContext: field },
    'configContext.js': { useConfigProvider: () => config, useMotionDuration: () => 200 },
    'useLocale.js': { useLocale: () => ({ locale: { name: 'zh-CN', messages: {} }, t: key => key }) },
    'themeColor.js': { useThemeColor: value => value ?? '#888' },
    'useToast.js': { useToast: () => ({ show() {} }) },
    'useDragEvents.js': { useDragEvents: options => options },
    'usePressState.js': { usePressState: () => ({ pressed: false, events: {}, start() {}, end() {} }) },
    'useHorizontalDrag.js': { useHorizontalDrag: () => ({ gestures: {} }) },
    'Bubble.js': { useBubbleController: props => ({ requested: props.show, disabled: props.disabled, request: value => changes.push(value) }) },
  };
  function load(file) {
    const path = resolve(sourceRoot, file);
    if (cache.has(path)) return cache.get(path);
    let code = compiled.get(path);
    if (!code) {
      code = ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: {
        target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX, jsxImportSource: '@lynx-js/react',
      } }).outputText;
      compiled.set(path, code);
    }
    const exports = {}; cache.set(path, exports);
    const require = name => {
      if (name in mocks) return mocks[name];
      const basename = name.split('/').at(-1);
      if (basename in mocks) return mocks[basename];
      assert.ok(name.startsWith('.'), `unmocked external ${name}`);
      const base = resolve(dirname(path), name.replace(/\.js$/, ''));
      const target = [base + '.ts', base + '.tsx', base + '.js'].find(existsSync);
      assert.ok(target, name);
      return load(target);
    };
    new Function('exports', 'require', code)(exports, require);
    return exports;
  }
  function mount(file, name, props = {}) {
    const Component = typeof file === 'function' ? file : load(file)[name];
    const instance = { slots: [], cursor: 0, dirty: false, props, ref: { current: null } };
    function render(next = instance.props) {
      instance.props = next; instance.cursor = 0; instance.dirty = false; active = instance;
      instance.node = Component({ ...next, render: state => { instance.state = state; return null; } }, instance.ref);
      return instance;
    }
    instance.update = patch => render({ ...instance.props, ...patch });
    instance.flush = () => { if (instance.dirty) render(); return instance; };
    render();
    return instance;
  }
  return { mount, load, config, feedback, changes, field };
}
const tick = async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); };
const pointer = (x, y = 0) => ({ clientX: x, clientY: y, touches: [{ clientX: x, clientY: y }] });

test('Radio/Checkbox有效变更各反馈一次，组禁用优先，ref与全选不震动', () => {
  const r = runtime(), radio = r.load('primitives/Radio.tsx');
  const group = r.mount('primitives/Radio.tsx', 'RadioGroupRoot', { defaultValue: 'a' });
  radio.Context.value = group.node.props.value;
  const item = r.mount('primitives/Radio.tsx', 'RadioRoot', { value: 'b' });
  item.state.tap(); item.state.tap();
  assert.deepEqual(r.feedback, ['selection']);
  group.update({ enableHapticFeedback: false }); radio.Context.value = group.node.props.value;
  const muted = r.mount('primitives/Radio.tsx', 'RadioRoot', { value: 'c', enableHapticFeedback: true });
  muted.state.tap(); assert.equal(r.feedback.length, 1);
  const boxes = r.load('primitives/Checkbox.tsx');
  const checkboxGroup = r.mount('primitives/Checkbox.tsx', 'CheckboxGroupRoot', { defaultValue: [], max: 1 });
  boxes.Context.value = checkboxGroup.node.props.value;
  const checkbox = r.mount('primitives/Checkbox.tsx', 'CheckboxRoot', { name: 'a' });
  checkbox.state.toggle(); assert.equal(r.feedback.length, 2);
  const overLimit = r.mount('primitives/Checkbox.tsx', 'CheckboxRoot', { name: 'b' });
  overLimit.state.toggle(); assert.equal(r.feedback.length, 2);
  boxes.Context.value = undefined;
  const standalone = r.mount('primitives/Checkbox.tsx', 'CheckboxRoot');
  standalone.ref.current.toggle(); assert.equal(r.feedback.length, 2);
  standalone.flush().state.toggle(); assert.equal(r.feedback.length, 3);
});

test('Rate默认开启，只在评分有效变化时反馈，readonly/disabled不反馈', () => {
  const r = runtime(), s = r.mount('primitives/Rate.tsx', 'RateRoot', { value: 1 });
  assert.deepEqual(r.feedback, []);
  s.state.handleRateHitTap2(0)(); assert.equal(r.feedback.length, 0);
  s.state.handleRateHitTap2(2)(); assert.deepEqual(r.feedback, ['selection']);
  s.update({ readonly: true }); s.state.handleRateHitTap2(3)();
  s.update({ readonly: false, disabled: true }); s.state.handleRateHitTap2(3)();
  assert.equal(r.feedback.length, 1);
});

test('PagedList每次下拉越阈值反馈一次，阈值抖动/首次加载/命令刷新不反馈', () => {
  const r = runtime(), props = { listId: 'haptics', refreshing: false, onRefresh() {}, onLoadMore() {} };
  const list = r.mount('primitives/PagedList.tsx', 'PagedListRoot', props);
  assert.equal(r.feedback.length, 0);
  list.state.headerOffset(0.5, true); list.state.headerOffset(1, true);
  list.state.headerOffset(0.8, true); list.state.headerOffset(1.1, true);
  list.state.headerOffset(0, true); list.state.headerOffset(1, true);
  assert.deepEqual(r.feedback, ['selection']);
  list.state.headerOffset(0, false); list.state.headerOffset(1, true);
  assert.equal(r.feedback.length, 2);
  list.update({ refreshEnabled: false }); list.state.nativeRefreshState(1);
  assert.equal(r.feedback.length, 2);
  const command = r.mount('primitives/PagedList.tsx', 'PagedListRoot', props);
  command.state.startRefresh(); assert.equal(r.feedback.length, 2);
  const initial = r.mount('primitives/PagedList.tsx', 'PagedListRoot', { ...props, refreshing: true });
  initial.state.headerOffset(1, true); assert.equal(r.feedback.length, 2);
});

test('InputNumber默认关闭，仅加减校验通过后反馈，键盘/边界/拒绝不反馈', async () => {
  const r = runtime(), s = r.mount('primitives/InputNumber.tsx', 'InputNumberRoot', { defaultValue: 1, max: 3 });
  s.state.tap(1); await tick(); assert.equal(r.feedback.length, 0);
  s.flush().update({ enableHapticFeedback: true, hapticFeedbackType: 'light' });
  s.state.tap(1); await tick(); assert.deepEqual(r.feedback, ['light']);
  s.flush().state.tap(1); await tick(); assert.equal(r.feedback.length, 1);
  s.state.edit('2'); await tick(); assert.equal(r.feedback.length, 1);
  s.flush().update({ beforeChange: () => false }); s.state.tap(-1); await tick();
  assert.equal(r.feedback.length, 1);
});

test('异步校验中关闭组件或全局反馈，已通过的结果也不补震', async () => {
  const r = runtime(); let accept;
  const s = r.mount('primitives/InputNumber.tsx', 'InputNumberRoot', {
    enableHapticFeedback: true, beforeChange: () => new Promise(resolve => { accept = resolve; }),
  });
  s.state.tap(1); s.update({ enableHapticFeedback: false }); accept(true); await tick();
  assert.equal(r.feedback.length, 0);
});

test('Calendar默认关闭，主动选日才反馈，重复/禁用/回填不反馈', () => {
  const r = runtime(), date = new Date(2026, 11, 10).getTime(), next = new Date(2026, 11, 11).getTime();
  const s = r.mount('primitives/CalendarView.tsx', 'CalendarViewRoot', { value: date });
  s.state.choose(next); assert.equal(r.feedback.length, 0);
  s.update({ enableHapticFeedback: true }); s.state.choose(next); assert.deepEqual(r.feedback, ['selection']);
  s.update({ value: next }); s.state.choose(next); assert.equal(r.feedback.length, 1);
  s.update({ disabled: true }); s.state.choose(date); assert.equal(r.feedback.length, 1);
});

test('SelectPicker默认开启，自动确认拒绝时不震动，重复和禁用不反馈', async () => {
  const r = runtime(), props = { visible: true, columns: [{ value: 'a', label: 'A' }], type: 'radio', showConfirm: false };
  const s = r.mount('primitives/SelectPicker.tsx', 'SelectPickerRoot', { ...props, beforeConfirm: () => false });
  s.state.update('a'); await tick(); assert.equal(r.feedback.length, 0);
  const accepted = r.mount('primitives/SelectPicker.tsx', 'SelectPickerRoot', props);
  accepted.state.update('a'); await tick(); assert.deepEqual(r.feedback, ['selection']);
  accepted.state.update('a'); await tick(); assert.equal(r.feedback.length, 1);
  accepted.update({ disabled: true }); accepted.state.update('b'); await tick(); assert.equal(r.feedback.length, 1);
});

test('Cascader叶子确认通过才反馈，校验拒绝/禁用不反馈', async () => {
  const r = runtime(), props = { visible: true, options: [{ value: 'a', label: 'A', isLeaf: true }] };
  const denied = r.mount('primitives/Cascader.tsx', 'CascaderRoot', { ...props, beforeConfirm: () => false });
  await denied.state.choose(denied.state.levels[0][0], 0); await tick(); assert.equal(r.feedback.length, 0);
  const accepted = r.mount('primitives/Cascader.tsx', 'CascaderRoot', props);
  await accepted.state.choose(accepted.state.levels[0][0], 0); await tick(); assert.deepEqual(r.feedback, ['selection']);
});

test('Segmented/Tabbar/Sidebar默认关闭，开启后仅有效导航且校验通过才反馈', async () => {
  const r = runtime();
  const segmented = r.mount('primitives/Segmented.tsx', 'SegmentedRoot', { options: ['a', 'b'], value: 'a' });
  segmented.state.choose(1); assert.equal(r.feedback.length, 0);
  segmented.update({ enableHapticFeedback: true }); segmented.state.choose(0); assert.equal(r.feedback.length, 0);
  segmented.state.choose(1); assert.equal(r.feedback.length, 1);
  const tabs = r.mount('primitives/Tabbar.tsx', 'TabbarRoot', { items: [{ name: 'a' }, { name: 'b' }], value: 'a', enableHapticFeedback: true, beforeChange: () => false });
  tabs.state.change('b'); await tick(); assert.equal(r.feedback.length, 1);
  tabs.update({ beforeChange: () => true }); tabs.state.change('b'); await tick(); assert.equal(r.feedback.length, 2);
  const sidebar = r.mount('primitives/Sidebar.tsx', 'SidebarRoot', { items: [{ value: 'a' }, { value: 'b' }], value: 'a', enableHapticFeedback: true });
  sidebar.state.handleSidebarItemPartTap({ value: 'a' })(); assert.equal(r.feedback.length, 2);
  sidebar.state.handleSidebarItemPartTap({ value: 'b' })(); await tick(); assert.equal(r.feedback.length, 3);
});

test('ActionSheet/Popover菜单默认关闭，开启后选有效项一次，关闭或loading不反馈', () => {
  const r = runtime(), sheet = r.mount('primitives/ActionSheet.tsx', 'ActionSheetRoot', { show: true });
  sheet.state.handleActionSheetActionPartTap({ name: 'test' }, 0)(); assert.equal(r.feedback.length, 0);
  sheet.update({ enableHapticFeedback: true });
  sheet.state.handleActionSheetActionPartTap({ name: 'test', loading: true }, 0)(); assert.equal(r.feedback.length, 0);
  sheet.state.handleActionSheetActionPartTap({ name: 'test' }, 0)(); assert.equal(r.feedback.length, 1);
  sheet.state.handleActionSheetCancelTap(); assert.equal(r.feedback.length, 1);
  const menu = r.mount('primitives/Popover.tsx', 'PopoverRoot', { show: true, mode: 'menu', enableHapticFeedback: true });
  menu.state.choose({ text: 'test', disabled: true }, 0); assert.equal(r.feedback.length, 1);
  menu.state.choose({ text: 'test' }, 0); menu.state.choose({ text: 'test' }, 0); assert.equal(r.feedback.length, 2);
});

test('FloatingPanel仅用户松手吸附新档位时反馈，取消和程序高度更新不反馈', () => {
  const r = runtime(), s = r.mount('primitives/FloatingPanel.tsx', 'FloatingPanelRoot', { anchors: [100, 300], defaultHeight: 100, enableHapticFeedback: true });
  s.state.headerEvents.onStart(pointer(0, 300)); s.state.headerEvents.onMove(pointer(0, 100));
  assert.equal(r.feedback.length, 0);
  s.state.headerEvents.onEnd(); assert.equal(r.feedback.length, 1);
  s.flush().update({ height: 100 }); assert.equal(r.feedback.length, 1);
  s.state.headerEvents.onStart(pointer(0, 300)); s.state.headerEvents.onMove(pointer(0, 100)); s.state.headerEvents.onCancel();
  assert.equal(r.feedback.length, 1);
});

test('Tabs用户切换可反馈，ref.setActive和重复选择不反馈', () => {
  const r = runtime(), props = { items: [{ name: 'a', title: 'A' }, { name: 'b', title: 'B' }], defaultValue: 'a' };
  const s = r.mount('primitives/Tabs.tsx', 'TabsRoot', props);
  s.state.select(1, true); assert.equal(r.feedback.length, 0);
  s.flush().update({ enableHapticFeedback: true });
  s.ref.current.setActive('a'); s.flush(); assert.equal(r.feedback.length, 0);
  s.state.select(1, true); assert.deepEqual(r.feedback, ['selection']);
  s.flush().state.select(1, true); assert.equal(r.feedback.length, 1);
});

test('SwipeAction只在手势展开吸附时反馈，ref关闭/取消/程序回填不反馈', async () => {
  const r = runtime(), s = r.mount('primitives/SwipeAction.tsx', 'SwipeActionRoot', { left: 'left', enableHapticFeedback: true });
  s.state.updateWidth('left', 100); s.flush();
  s.state.gestures.onStart(pointer(0)); s.state.gestures.onMove(pointer(80));
  assert.equal(r.feedback.length, 0);
  s.state.gestures.onEnd(); await tick(); assert.deepEqual(r.feedback, ['selection']);
  s.flush(); await s.ref.current.close(); s.flush(); assert.equal(r.feedback.length, 1);
  s.state.gestures.onStart(pointer(0)); s.state.gestures.onMove(pointer(80)); s.state.gestures.onCancel();
  s.update({ value: 'left' }); assert.equal(r.feedback.length, 1);
});

test('SlideVerify可分别配置成功/失败类型，默认关闭、重置和取消不反馈', () => {
  const r = runtime(), s = r.mount('primitives/SlideVerify.tsx', 'SlideVerifyRoot', { enableHapticFeedback: true, successHapticFeedbackType: 'heavy', failureHapticFeedbackType: 'medium' });
  s.state.record({ width: 200, height: 40 }); s.flush();
  s.state.gestures.onStart(pointer(0)); s.state.gestures.onEnd(pointer(160));
  assert.deepEqual(r.feedback, ['heavy']);
  s.ref.current.reset(); s.flush(); assert.equal(r.feedback.length, 1);
  s.state.gestures.onStart(pointer(0)); s.state.gestures.onEnd(pointer(40));
  assert.deepEqual(r.feedback, ['heavy', 'medium']);
  s.flush(); s.state.gestures.onStart(pointer(0)); s.state.gestures.onCancel(pointer(50));
  assert.equal(r.feedback.length, 2);
  const silent = r.mount('primitives/SlideVerify.tsx', 'SlideVerifyRoot');
  silent.state.record({ width: 200, height: 40 }); silent.flush();
  silent.state.gestures.onStart(pointer(0)); silent.state.gestures.onEnd(pointer(160));
  assert.equal(r.feedback.length, 2);
});

test('IndexBar主动选择索引反馈，列表被动滚动/重复点击不反馈', () => {
  const r = runtime(), IndexBar = r.load('IndexBar.tsx').IndexBar;
  const node = IndexBar({ listId: 'haptic-index', sections: [{ index: 'A', data: [] }, { index: 'B', data: [] }], renderItem: () => null });
  const wrapper = r.mount(node.type, undefined, node.props);
  const content = node.props.render(wrapper.state);
  const s = r.mount(content.type, undefined, content.props);
  const find = (node, type) => {
    if (!node) return [];
    if (Array.isArray(node)) return node.flatMap(item => find(item, type));
    if (typeof node !== 'object') return [];
    return [...(node.type === type ? [node] : []), ...find(node.props?.children, type)];
  };
  find(s.node, 'OfficialList')[0].props.onScroll({ detail: { scrollTop: 40 } });
  assert.equal(r.feedback.length, 0);
  const indices = find(s.node, 'IndexBarIndex');
  indices[0].props.bindtap(); assert.deepEqual(r.feedback, ['selection']);
  indices[0].props.bindtap(); assert.equal(r.feedback.length, 1);
});
