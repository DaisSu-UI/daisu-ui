import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const source = ts.transpile(readFileSync(new URL('../packages/daisu-ui/src/pagedListController.ts', import.meta.url), 'utf8'), { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext });
const { createPagedListController } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
function setup(overrides = {}) {
  const calls = [], more = [];
  const options = { listId: 'list', vertical: true, browser: false, refactored: true, changeHasMore: value => more.push(value), ...overrides };
  const node = selector => ({ invoke: args => ({ exec() { calls.push({ selector, ...args }); } }) });
  const list = node('#list');
  const control = createPagedListController({ list: () => list, select: node, options: () => options });
  return { ...control, calls, more };
}
test('scrollTo preserves alignment, index, offset and completion callbacks', () => {
  const s = setup(), completed = [];s.methods.scrollTo(true, 'none', 7, 12, result => completed.push(result));
  assert.deepEqual(s.calls[0].params, { position: 7, index: 7, smooth: true, alignTo: 'none', offset: 12, useScroller: true });
  s.calls[0].success('done');assert.deepEqual(completed, ['done']);
});
test('Web animated return to top avoids the SDK direct-reset path, while native and instant scrolling keep position=0', () => {
  const browser = setup({ browser: true }); browser.methods.scrollTo(true, 'top', 0, 0);
  assert.equal(browser.calls[0].params.smooth, true);
  assert.equal(browser.calls[0].params.position, undefined);
  assert.equal(browser.calls[0].params.offset, 0);
  const native = setup(); native.methods.scrollTo(true, 'top', 0, 0);
  assert.equal(native.calls[0].params.position, 0);
  browser.methods.scrollTo(false, 'top', 0, 0);
  assert.equal(browser.calls[1].params.position, 0);
});
test('actual installed Web SDK method receives a smooth request without first resetting the current offset', () => {
  const sdk = readFileSync(new URL('../node_modules/@lynx-js/web-elements/dist/elements/XList/XList.js', import.meta.url), 'utf8');
  const ast = ts.createSourceFile('XList.js', sdk, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  let method;
  function visit(node) { if (ts.isMethodDeclaration(node) && node.name.getText(ast) === 'scrollToPosition') method = node.getText(ast); ts.forEachChild(node, visit); }
  visit(ast); assert.ok(method, 'the installed SDK must expose scrollToPosition');
  const invokeSdk = new Function(`return ({${method.replaceAll('this.#getListContainer()', 'this.container')}}).scrollToPosition`)();
  const s = setup({ browser: true }); s.methods.scrollTo(true, 'top', 0, 0);
  let top = 900, jumps = 0; const requests = [];
  const container = { get scrollTop() { return top; }, set scrollTop(value) { top = value; jumps++; },
    set scrollLeft(_value) { jumps++; }, scrollTo: options => requests.push(options) };
  invokeSdk.call({ container }, s.calls[0].params);
  assert.equal(top, 900); assert.equal(jumps, 0);
  assert.deepEqual(requests, [{ left: 0, top: 0, behavior: 'smooth' }]);
});
test('automatic scrolling stops before another scroll command and on unmount', () => {
  const s = setup();s.methods.autoScroll('80px', true, true);s.methods.scrollTo(false, 'top');
  assert.equal(s.calls[1].method, 'autoScroll');assert.equal(s.calls[1].params.start, false);
  s.methods.autoScroll('-50px', true, false);s.dispose();assert.equal(s.calls.at(-1).params.start, false);
  const count = s.calls.length;s.methods.autoScroll('100px', true, true);assert.equal(s.calls.length, count);
});
test('visible cell query returns native results and forwards native errors', () => {
  const s = setup(), values = [], errors = [];s.methods.getVisibleCells(value => values.push(value), error => errors.push(error));
  const cells = [{ itemKey: 'medical-1', index: 0 }];s.calls[0].success(cells);assert.equal(values[0], cells);
  s.methods.getVisibleCells(undefined, error => errors.push(error));s.calls[1].fail({ code: 3 });assert.equal(errors[0].code, 3);
});
test('changeHasMoreStatus remains available for uncontrolled lists', () => { const s=setup();s.methods.changeHasMoreStatus(false);s.methods.changeHasMoreStatus(true);assert.deepEqual(s.more,[false,true]); });
for (const browser of [false, true]) for (const alignment of ['top', 'middle', 'bottom', 'none']) {
  test(`nested target realizes item before measuring and aligns correctly: browser=${browser}, ${alignment}`, () => {
    const s = setup({ browser }), results = [], errors = [];
    s.methods.scrollIntoID(true, alignment, 'row-8', 'field', 8, 10, r => results.push(r), r => errors.push(r));
    assert.equal(s.calls.length, 1);assert.equal(s.calls[0].params.position, 8);s.calls[0].success({});
    assert.equal(s.calls.length, 4);assert.equal(s.calls[2].selector, '[id="list"] [id="row-8"]');assert.equal(s.calls[3].selector, '[id="list"] [id="row-8"] [id="field"]');
    // 列表和条目都不在屏幕原点，防止把屏幕坐标误当条目内偏移。
    s.calls[3].success({ top: 340, left: 80, height: 40, width: 40 });s.calls[1].success({ top: 100, left: 0, height: 500, width: 360 });
    assert.equal(s.calls.length, 4);s.calls[2].success({ top: 200, left: 0, height: 600, width: 360 });
    assert.equal(s.calls.length, 5);
    const aligned = alignment === 'bottom' ? 460 : alignment === 'middle' ? 230 : alignment === 'none' ? 140 : 0;
    const delta = 140 - aligned - 10;
    assert.equal(s.calls[4].params.offset, browser ? delta : -delta);s.calls[4].success('aligned');assert.deepEqual(results,['aligned']);assert.deepEqual(errors,[]);
  });
}
test('target errors and unsupported legacy lists fail explicitly without stale scrolls', () => {
  const s = setup(), errors = [];s.methods.scrollIntoID(false,'top','row','field',4,0,undefined,e=>errors.push(e));s.calls[0].fail({ code: 2 });assert.equal(errors.length,1);assert.equal(s.calls.length,1);
  const old = setup({refactored:false});old.methods.scrollIntoID(false,'top','row','field',1,0,undefined,e=>errors.push(e));assert.equal(errors.at(-1).code,'PAGED_LIST_REFACTOR_REQUIRED');assert.equal(old.calls.length,0);
  s.methods.scrollIntoID(false,'top','row > outside','field',1,0,undefined,e=>errors.push(e));assert.equal(errors.at(-1).code,'PAGED_LIST_INVALID_TARGET');
});
test('superseded or unmounted target queries cannot move a later page', () => {
  const s=setup(),errors=[];s.methods.scrollIntoID(false,'top','row','field',3,0,undefined,e=>errors.push(e));const old=s.calls[0];s.methods.scrollTo(false,'top',0);old.success({});assert.equal(s.calls.length,2);assert.equal(errors[0].code,'PAGED_LIST_CANCELLED');
  s.methods.scrollIntoID(false,'top','row','field',2,0,undefined,e=>errors.push(e));const pending=s.calls.at(-1);s.dispose();pending.success({});assert.equal(s.calls.length,3);assert.equal(errors.at(-1).code,'PAGED_LIST_CANCELLED');
  s.methods.getVisibleCells(undefined,e=>errors.push(e));assert.equal(errors.at(-1).code,'PAGED_LIST_UNMOUNTED');
});
test('horizontal nested target uses horizontal extents and preserves requested offset', () => {
  const s=setup({vertical:false});s.methods.scrollIntoID(false,'middle','row','field',2,5);s.calls[0].success({});
  s.calls[1].success({top:0,left:0,width:400,height:600});s.calls[2].success({top:0,left:100,width:600,height:600});s.calls[3].success({top:0,left:280,width:40,height:20});
  assert.equal(s.calls[4].params.offset,5);
});
test('unmount cancels pending visible-cell callbacks exactly once and ignores late native success',()=>{
  const s=setup(),successes=[],errors=[];s.methods.getVisibleCells(value=>successes.push(value),error=>errors.push(error));const pending=s.calls[0];s.dispose();pending.success([{itemKey:'stale'}]);pending.fail({code:2});
  assert.deepEqual(successes,[]);assert.equal(errors.length,1);assert.equal(errors[0].code,'PAGED_LIST_UNMOUNTED');
});
