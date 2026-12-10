import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// 执行真实刷新控制器和 effect；模拟 React 批处理及计时，不代替设备拖动验收。
let hooks;
const react = {
  useRef: value => hooks.ref(value), useState: value => hooks.state(value), useEffect: (fn, deps) => hooks.effect(fn, deps),
};
const source = ts.transpileModule(readFileSync(new URL('../packages/daisu-ui/src/primitives/PagedList.tsx', import.meta.url), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, jsxImportSource: '@lynx-js/react' },
}).outputText;
const modules = { '@lynx-js/react': react, '@lynx-js/react/jsx-runtime': { jsx: (type, props) => ({ type, props }) },
  '../useHapticFeedback.js': { useComponentHapticFeedback: () => () => {} },
  './parts.js': { createViewPart: () => () => null }, '../useLocale.js': { useLocale: () => ({ t: key => key }) },
  './state.js': { PartStateProvider() {}, controllerPartState: value => value },
};
const exports = {};
new Function('exports', 'require', source)(exports, name => { assert.ok(name in modules, name); return modules[name]; });
const savedTimeout = globalThis.setTimeout, savedClear = globalThis.clearTimeout;
afterEach(() => { globalThis.setTimeout = savedTimeout; globalThis.clearTimeout = savedClear; });
function setup(extra = {}) {
  const slots = [], effectSlots = [], timers = new Map();
  let cursor = 0, queued = [], dirty = false, current, nextId = 0, clock = 0, finishes = 0;
  const props = { listId: 'refresh-regression', refreshing: false, onRefresh() {}, onLoadMore() {},
    listRef: { current: { finishRefresh() { finishes++; } } }, ...extra };
  globalThis.setTimeout = (fn, delay) => { timers.set(++nextId, { fn, at: clock + delay }); return nextId; };
  globalThis.clearTimeout = id => timers.delete(id);
  hooks = {
    ref(value) { const index = cursor++; if (!(index in slots)) slots[index] = { current: value }; return slots[index]; },
    state(value) { const index = cursor++; if (!(index in slots)) slots[index] = value; return [slots[index], next => {
      const result = typeof next === 'function' ? next(slots[index]) : next;
      if (!Object.is(slots[index], result)) { slots[index] = result; dirty = true; }
    }]; },
    effect(fn, deps) { const index = cursor++, previous = effectSlots[index];
      if (!previous || deps.some((value, i) => !Object.is(value, previous.deps[i]))) {
        effectSlots[index] = { deps, cleanup: previous?.cleanup };
        queued.push(() => { previous?.cleanup?.(); effectSlots[index].cleanup = fn(); });
      }
    },
  };
  function flush() {
    let runs = 0;
    do {
      assert.ok(runs++ < 30, '刷新不能产生永久重渲染');
      dirty = false; cursor = 0;
      exports.PagedListRoot({ ...props, render: value => { current = value; return null; } });
      const tasks = queued; queued = []; tasks.forEach(fn => fn());
    } while (dirty);
  }
  flush();
  return { props, timers, flush, get state() { return current; }, get finishes() { return finishes; },
    async settle() { await Promise.resolve(); await Promise.resolve(); flush(); },
    advance(ms) { clock += ms; for (const [id, timer] of [...timers]) if (timer.at <= clock) { timers.delete(id); timer.fn(); } flush(); },
    dispose() { effectSlots.forEach(slot => slot?.cleanup?.()); },
  };
}

test('离线立即失败：即使refreshing没有呈现true，也显示失败并停留1200ms', async () => {
  const s = setup({ onRefresh: () => Promise.reject(new Error('网络连接失败，请检查网络')) });
  s.state.startRefresh(); s.flush(); await s.settle();
  assert.equal(s.state.refreshState, 'error');
  assert.equal(s.state.refreshFailure, '网络连接失败，请检查网络');
  assert.equal(s.finishes, 0);
  s.advance(1199); assert.equal(s.state.refreshState, 'error');
  s.advance(1); assert.equal(s.state.refreshState, 'idle'); assert.equal(s.finishes, 1);
});
test('请求Promise未完成时，受控refreshing变化不能提前判定成功', async () => {
  let reject;
  const s = setup({ onRefresh: () => new Promise((_resolve, no) => { reject = no; }) });
  s.state.startRefresh(); s.flush();
  s.props.refreshing = true; s.flush(); s.props.refreshing = false; s.flush();
  assert.equal(s.state.refreshState, 'refreshing');
  reject(new Error('网络连接失败，请检查网络')); await s.settle();
  assert.equal(s.state.refreshState, 'error');
});
test('刷新成功立即归位；无Promise的受控错误也保留默认失败提示', async () => {
  const success = setup({ onRefresh: () => Promise.resolve() });
  success.state.startRefresh(); success.flush(); await success.settle();
  assert.equal(success.state.refreshState, 'idle'); assert.equal(success.finishes, 1);
  const failure = setup(); failure.state.startRefresh(); failure.flush();
  failure.props.refreshError = true; failure.flush();
  assert.equal(failure.state.refreshState, 'error'); assert.equal(failure.finishes, 0);
});
test('失败反馈中重试会取消旧计时器；旧请求不能结束新一轮刷新', async () => {
  let resolve;
  const s = setup({ onRefresh: () => Promise.reject(new Error('离线')) });
  s.state.startRefresh(); s.flush(); await s.settle(); s.advance(500);
  s.props.onRefresh = () => new Promise(yes => { resolve = yes; }); s.flush();
  s.state.startRefresh(); s.flush(); s.advance(2000);
  assert.equal(s.state.refreshState, 'refreshing'); assert.equal(s.finishes, 0);
  resolve(); await s.settle(); assert.equal(s.finishes, 1);
});
test('卸载或禁用后，迟到的请求失败不更新状态或留下计时器', async () => {
  for (const dispose of [false, true]) {
    let reject;
    const s = setup({ onRefresh: () => new Promise((_resolve, no) => { reject = no; }) });
    s.state.startRefresh(); s.flush();
    if (dispose) s.dispose(); else { s.props.refreshEnabled = false; s.flush(); }
    reject(new Error('迟到的失败')); await s.settle();
    assert.equal(s.timers.size, 0); assert.notEqual(s.state.refreshState, 'error');
  }
});
test('显式设置0可立即收起失败反馈，保持可配置行为', async () => {
  const s = setup({ refreshCompleteDelay: 0, onRefresh: () => Promise.reject(new Error('离线')) });
  s.state.startRefresh(); s.flush(); await s.settle();
  assert.equal(s.state.refreshState, 'idle'); assert.equal(s.finishes, 1); assert.equal(s.timers.size, 0);
});
