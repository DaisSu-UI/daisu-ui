import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// 执行真实视觉组合和状态控制器；原生列表/展示组件隔离为可观察节点，不模拟设备渲染。
const node = (type, props) => ({ type, props });
const react = { useState: value => [value, () => {}], useRef: current => ({ current }), useEffect() {}, useImperativeHandle() {} };
function load(file, modules) {
  const source = readFileSync(new URL(`../packages/daisu-ui/src/${file}`, import.meta.url), 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
    jsx: ts.JsxEmit.ReactJSX, jsxImportSource: '@lynx-js/react' } }).outputText;
  const exports = {};
  new Function('exports', 'require', output)(exports, name => {
    if (name === '@lynx-js/react') return react;
    if (name === '@lynx-js/react/jsx-runtime') return { jsx: node, jsxs: node };
    assert.ok(name in modules, name); return modules[name];
  });
  return exports;
}
const passthrough = props => node('view', props);
const { PagedListRoot, DataListBody } = load('primitives/PagedList.tsx', {
  '../useHapticFeedback.js': { useComponentHapticFeedback: () => () => {} },
  './parts.js': { createViewPart: () => passthrough },
  '../useLocale.js': { useLocale: () => ({ t: key => ({ 'list.empty': '暂无数据', 'list.failed': '暂时无法加载', 'list.retry': '重新加载' })[key] ?? key }) },
  './state.js': { PartStateProvider: passthrough, controllerPartState: state => state },
});
const { PagedList } = load('PagedList.tsx', {
  '@lynx-js/lynx-ui': {}, './usePagedListHandle.js': { usePagedListHandle: () => ({ methods: {} }) },
  './Transition.js': { Transition: ({ show, children }) => show ? children : null },
  './primitives/PagedList.js': { PagedListRoot, DataListBody },
  './Loading.js': { Loading: props => node('loading', props) }, './Loadmore.js': { Loadmore: props => node('loadmore', props) },
  './Icon.js': { Icon: props => node('icon', props) }, './Button.js': { Button: props => node('button', props) },
  './Empty.js': { Empty: props => node('empty', { ...props, children: props.bottom }) },
  './PagedListMotion.js': { MtsPagedList: ({ state, footer }) => node('list', { children: [state.children, footer] }) },
  './PagedListItem.js': { PagedListItemContext: { Provider: passthrough } },
});
function render(props) {
  const results = [];
  function walk(item) {
    if (Array.isArray(item)) { item.forEach(walk); return; }
    if (!item || typeof item !== 'object') return;
    if (typeof item.type === 'function') { walk(item.type(item.props)); return; }
    results.push(item); walk(item.props.children);
  }
  walk(PagedList({ listId: 'test-state', refreshing: false, onRefresh() {}, onLoadMore() {}, ...props }));
  return results;
}

test('successful empty responses use the default Empty and hide pagination', () => {
  const nodes = render({ empty: true });
  assert.equal(nodes.find(item => item.type === 'empty').props.tip, '暂无数据');
  assert.equal(nodes.filter(item => item.type === 'loadmore').length, 0);
  assert.equal(nodes.find(item => item.type === 'list-item').props['full-span'], true);
});
test('loading and refresh suppress empty/error placeholders and preserve supplied loading content', () => {
  for (const flags of [{ loading: true }, { refreshing: true }]) {
    const nodes = render({ ...flags, empty: true, error: '旧错误', children: node('skeleton', {}) });
    assert.ok(nodes.some(item => item.type === 'skeleton'));
    assert.equal(nodes.filter(item => item.type === 'empty' || item.type === 'loadmore').length, 0);
  }
});
test('default page errors retry refresh instead of loading page two even when pagination is disabled', () => {
  let refreshed = 0, more = 0;
  const nodes = render({ empty: true, error: '请求失败', loadMoreEnabled: false,
    onRefresh: () => refreshed++, onLoadMore: () => more++ });
  assert.equal(nodes.find(item => item.type === 'empty').props.tip, '请求失败');
  nodes.find(item => item.type === 'button').props.onTap();
  assert.equal(refreshed, 1); assert.equal(more, 0);
});
test('empty/error slots replace defaults; error slot receives a deduplicated retry callback', () => {
  assert.ok(render({ empty: true, emptyContent: node('custom-empty', {}) }).some(item => item.type === 'custom-empty'));
  let retried = 0;
  const nodes = render({ error: true, loadMoreEnabled: false, onRetry: () => retried++, errorContent: retry => node('custom-error', { retry }) });
  assert.equal(nodes.filter(item => item.type === 'empty').length, 0);
  const retry = nodes.find(item => item.type === 'custom-error').props.retry;
  retry(); retry(); assert.equal(retried, 1);
  assert.equal(render({ empty: true, emptyContent: null }).filter(item => item.type === 'empty').length, 0);
});
test('requests with retained data use a bottom error and keep records visible', () => {
  const nodes = render({ children: node('record', { id: 'kept' }), loadMoreError: '第二页失败' });
  assert.ok(nodes.some(item => item.type === 'record'));
  assert.equal(nodes.filter(item => item.type === 'empty').length, 0);
  assert.equal(nodes.find(item => item.type === 'loadmore').props.state, 'error');
});
