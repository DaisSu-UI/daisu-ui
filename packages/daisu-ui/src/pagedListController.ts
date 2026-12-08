import type { NodesRef } from '@lynx-js/types';
import type { PagedListRef } from './PagedList.js';

type Callback = (result: unknown) => void;
type Rect = { top: number; left: number; width: number; height: number };
type Options = { listId: string; vertical: boolean; browser: boolean; refactored: boolean; debugLogLevel?: number; changeHasMore: (value: boolean) => void };
/** 后台UI方法桥；与MTS/原生刷新共用同一组滚动方法，不持有主线程节点。 */
export function createPagedListController(access: {
  list: () => NodesRef | null;
  select: (selector: string) => NodesRef;
  options: () => Options;
  beforeScroll?: (automatic: boolean) => void;
}) {
  let disposed = false, autoNode: NodesRef | null = null, cancelPending: (() => void) | undefined;
  const inFlight = new Set<() => void>();
  const error = (code: string, message: string) => ({ code, message });
  function invoke(node: NodesRef | null, method: string, params?: object, success?: Callback, fail?: Callback) {
    'background only';
    if (disposed || !node) { fail?.(error('PAGED_LIST_UNMOUNTED', '列表尚未就绪或已卸载')); return; }
    if ((access.options().debugLogLevel ?? 0) >= 3) console.info('[PagedList] invoke', method, params);
    let active = true;
    const finish = (callback: Callback | undefined, result: unknown) => {
      'background only'; if (!active) return; active = false; inFlight.delete(cancelled); callback?.(result);
    };
    const cancelled = () => { 'background only'; finish(fail, error('PAGED_LIST_UNMOUNTED', '列表已卸载，忽略未完成的UI操作')); };
    inFlight.add(cancelled);
    node.invoke({ method, ...(params ? { params } : {}), success: result => { 'background only'; finish(success, result); }, fail: result => {
      'background only'; if ((access.options().debugLogLevel ?? 0) >= 1) console.error('[PagedList] invoke failed', method, result); finish(fail, result);
    } }).exec();
  }
  function cancel() { 'background only'; const previous = cancelPending; cancelPending = undefined; previous?.(); }
  function stopAuto() {
    'background only';
    if (autoNode) { invoke(autoNode, 'autoScroll', { rate: '0px', start: false, autoStop: true }); autoNode = null; }
  }
  function prepare(automatic = false) { 'background only'; cancel(); stopAuto(); access.beforeScroll?.(automatic); }
  function scrollParams(animated: boolean, alignTo: string, index: number, offset: number) {
    'background only';
    // Web SDK 的 position=0 会先直接赋 scrollTop=0，使 smooth 无法产生动画。
    // 第0项的偏移仍以列表起点为准，Web动画仅传offset即可；App保留原生position。
    const position = access.options().browser && animated && index === 0 ? {} : { position: index };
    return { ...position, index, smooth: animated, alignTo, offset, useScroller: true };
  }
  const scrollTo: PagedListRef['scrollTo'] = (animated, alignTo, index = 0, offset = 0, success, fail) => {
    'background only'; prepare();
    invoke(access.list(), 'scrollToPosition', scrollParams(animated, alignTo, index, offset), success, fail);
  };
  const scrollIntoID: PagedListRef['scrollIntoID'] = (animated, alignTo, listItemID, id, index, offset = 0, success, fail) => {
    'background only'; prepare();
    const options = access.options();
    if (disposed) { fail?.(error('PAGED_LIST_UNMOUNTED', '列表已卸载')); return; }
    if (!options.refactored) { fail?.(error('PAGED_LIST_REFACTOR_REQUIRED', '条目内部定位需要useRefactorList=true')); return; }
    if (![options.listId, listItemID, id].every(value => /^[\w-]+$/.test(value)) || !Number.isInteger(index) || index < 0) {
      fail?.(error('PAGED_LIST_INVALID_TARGET', '定位ID仅支持字母、数字、下划线和横线，索引必须为非负整数')); return;
    }
    let complete = false;
    const done = (callback: Callback | undefined, result: unknown) => {
      'background only'; if (complete) return; complete = true; cancelPending = undefined; callback?.(result);
    };
    const rejected = (result: unknown) => { 'background only'; done(fail, result); };
    cancelPending = () => { 'background only'; rejected(error('PAGED_LIST_CANCELLED', '定位已被新操作或卸载取消')); };
    const list = access.list();
    // 索引用于让回收列表先创建目标条目；第二步只在该条目内查找，避免命中其他页面同名节点。
    invoke(list, 'scrollToPosition', scrollParams(animated, 'top', index, 0), () => {
      'background only'; if (complete || disposed) return;
      let viewport: Rect | undefined, row: Rect | undefined, target: Rect | undefined;
      const finish = () => {
        'background only'; if (!viewport || !row || !target || complete || disposed) return;
        const position = options.vertical ? target.top - row.top : target.left - row.left;
        const size = options.vertical ? target.height : target.width;
        const extent = options.vertical ? viewport.height : viewport.width;
        if (![position, size, extent].every(Number.isFinite)) { rejected(error('PAGED_LIST_INVALID_RECT', '目标节点尚无有效布局')); return; }
        const aligned = alignTo === 'bottom' ? extent - size : alignTo === 'middle' ? (extent - size) / 2 : alignTo === 'none' ? position : 0;
        const delta = position - aligned - offset;
        // Web当前scrollToPosition的offset表示滚动量，App表示条目视觉偏移，方向相反。
        invoke(list, 'scrollToPosition', scrollParams(animated, 'top', index, options.browser ? delta : -delta),
          result => { 'background only'; done(success, result); }, rejected);
      };
      invoke(list, 'boundingClientRect', undefined, result => { 'background only'; viewport = result as Rect; finish(); }, rejected);
      const rowSelector = `[id="${options.listId}"] [id="${listItemID}"]`;
      const selector = `${rowSelector}${id === listItemID ? '' : ` [id="${id}"]`}`;
      invoke(access.select(rowSelector), 'boundingClientRect', undefined, result => { 'background only'; row = result as Rect; finish(); }, rejected);
      invoke(access.select(selector), 'boundingClientRect', undefined, result => { 'background only'; target = result as Rect; finish(); }, rejected);
    }, rejected);
  };
  const autoScroll: PagedListRef['autoScroll'] = (rate, start, autoStop) => {
    'background only'; if (disposed) return; prepare(start);
    const list = access.list();
    if (start) autoNode = list;
    invoke(list, 'autoScroll', { rate, start, autoStop });
  };
  const getVisibleCells: PagedListRef['getVisibleCells'] = (success, fail) => {
    'background only'; invoke(access.list(), 'getVisibleCells', undefined, success, fail);
  };
  const changeHasMoreStatus = (hasMore: boolean) => { 'background only'; if (!disposed) access.options().changeHasMore(hasMore); };
  function dispose() {
    'background only';
    if (disposed) return;
    const node = autoNode; autoNode = null; disposed = true;
    // 业务失败回调即使抛错，也不能阻止其他取消通知和自动滚动清理。
    try { cancel(); } catch (reason) { console.error('[PagedList] cancellation callback failed', reason); }
    for (const pending of [...inFlight]) { try { pending(); } catch (reason) { console.error('[PagedList] cancellation callback failed', reason); } }
    node?.invoke({ method: 'autoScroll', params: { rate: '0px', start: false, autoStop: true } }).exec();
  }
  return { methods: { scrollTo, scrollIntoID, autoScroll, getVisibleCells, changeHasMoreStatus }, dispose };
}
