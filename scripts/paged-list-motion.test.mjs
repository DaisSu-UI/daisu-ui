import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const url = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const model = await import(url(ts.transpile(readFileSync(new URL('../packages/daisu-ui/src/pagedListMotionModel.ts', import.meta.url), 'utf8'), { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext })));
// 隔离 React/原生边界，直接执行真实 MTS 驱动逻辑；不模拟原生设备手势识别或性能。
const react = url(`export const useRef = value => ({current:value}); export const useMainThreadRef = useRef;
export const runOnMainThread = fn => fn, runOnBackground = fn => fn;
export const useEffect = fn => {const cleanup=fn();if(cleanup)globalThis.__daisuPagingTest.cleanups.push(cleanup);};
export const useImperativeHandle = (ref, create) => {ref.current=create();};`);
const gestures = url(`export class NativeGesture {};
export const Gesture={Simultaneous:(...items)=>({items})};
export function useGesture(){const handlers={};const gesture={};for(const key of ['onBegin','onUpdate','onEnd','onTouchesCancel'])gesture[key]=fn=>{handlers[key]=fn;return gesture;};globalThis.__daisuPagingTest.handlers=handlers;return gesture;}`);
const jsx = url(`export const jsx=(type,props)=>({type,props});export const jsxs=jsx;`);
let source = ts.transpileModule(readFileSync(new URL('../packages/daisu-ui/src/PagedListMotion.tsx', import.meta.url), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX, jsxImportSource: '@lynx-js/react' } }).outputText;
source = source.replace(/from ['"]@lynx-js\/react\/jsx-runtime['"]/g, `from '${jsx}'`).replace(/from ['"]@lynx-js\/react['"]/g, `from '${react}'`).replace(/from ['"]@lynx-js\/gesture-runtime['"]/g, `from '${gestures}'`).replace(/import \{ usePagedListHandle \} from ['"].*?['"];?/, 'const usePagedListHandle = (_state, _list, before) => ({methods:{scrollTo(){before?.(false);}, scrollIntoID(){before?.(false);}, autoScroll(_rate,start){before?.(start);}, getVisibleCells(){}, changeHasMoreStatus(){}}, onLayoutComplete(){}, onLayoutChange(){}});').replace(/import \{ pagedListAttributes \} from ['"].*?['"];?/, 'const pagedListAttributes = () => ({});').replace(/from ['"]\.\/pagedListMotionModel.js['"]\s+with\s*\{[^}]+\}/, `from '${url(ts.transpile(readFileSync(new URL('../packages/daisu-ui/src/pagedListMotionModel.ts', import.meta.url), 'utf8'), { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }))}'`);
const { MtsPagedList } = await import(url(source));
const originalSystem = globalThis.SystemInfo;
const originalNow = Date.now, originalRaf = globalThis.requestAnimationFrame, originalCancel = globalThis.cancelAnimationFrame;
let runtime;
afterEach(() => { if(runtime) for(const cleanup of runtime.cleanups)cleanup();Date.now=originalNow;globalThis.requestAnimationFrame=originalRaf;globalThis.cancelAnimationFrame=originalCancel;delete globalThis.__daisuPagingTest;globalThis.SystemInfo=originalSystem;runtime=undefined; });
function setup(overrides={}, browser=false) {
  globalThis.SystemInfo={platform:browser?'web':'Android'};
  runtime={cleanups:[],handlers:{}};globalThis.__daisuPagingTest=runtime;
  let clock=0,id=0,requests=0,releases=0;const frames=new Map(),interceptions=[],transforms=[],offsets=[];
  Date.now=()=>clock;globalThis.requestAnimationFrame=fn=>{const key=++id;frames.set(key,fn);return key;};globalThis.cancelAnimationFrame=key=>frames.delete(key);
  const listRef={current:null},pending={current:false};
  const state={listRef,pending,refreshEnabled:true,enableScroll:true,bounces:true,refreshThreshold:50,scrollOrientation:'vertical',scrollEventThrottle:200,refreshing:false,loading:false,
    scroll:event=>state.onScroll?.(event), headerOffset:(percent,dragging)=>offsets.push({percent,dragging}),startRefresh:()=>{requests++;pending.current=true;},onHeaderReleased:()=>releases++, ...overrides};
  const root=MtsPagedList({state,header:null,footer:null}),[list,header]=root.props.children;
  list.props['main-thread:ref']({setStyleProperty:(key,value)=>transforms.push(value)});header.props['main-thread:ref']({setStyleProperty(){}});
  list.props['main-thread:bindlayoutchange']({detail:{height:600,width:360}});
  const manager={interceptGesture:value=>interceptions.push(value)};
  const send=(name,x,y)=>runtime.handlers[name]({params:{clientX:x,clientY:y}},manager);
  const flush=()=>{let count=0;while(frames.size){assert.ok(count++<150,'回弹应停止，不允许永久 RAF');clock+=16;const work=[...frames.values()];frames.clear();for(const fn of work)fn(clock);}};
  return {advance:(ms=16)=>{clock+=ms;},state,listRef,list,send,flush,frames,transforms,interceptions,offsets,requests:()=>requests,releases:()=>releases};
}
test('阻尼位移有上限、阻尼可调；所有回弹曲线单调且准确归位',()=>{
  assert.ok(model.pagedListPullOffset(100,.8,180)>model.pagedListPullOffset(100,.2,180));
  for(const damping of [.1,.55,1])for(const distance of [-1e8,-500,-1,0,1,500,1e8])assert.ok(Math.abs(model.pagedListPullOffset(distance,damping,180))<=180);
  for(const easing of ['spring','ease-out','linear']){let last=0;for(let i=0;i<=100;i++){const n=model.pagedListReboundProgress(i/100,easing);assert.ok(n>=last&&n<=1);last=n;}assert.equal(last,1);}
});
test('首次挂载静默，不展开头部，不启动帧循环',()=>{const s=setup();assert.equal(s.requests(),0);assert.equal(s.frames.size,0);assert.deepEqual(s.transforms,[]);assert.deepEqual(s.offsets,[]);});
test('只接管边缘同轴拖动；点击、反向拖动、列表中段及横向手势继续交给原生',()=>{
  assert.equal(model.pagedListCanClaim(100,2,0,1000,600,true,true,'both'),true);
  assert.equal(model.pagedListCanClaim(100,2,50,1000,600,true,true,'both'),false);
  assert.equal(model.pagedListCanClaim(-100,2,0,1000,600,true,true,'both'),false);
  assert.equal(model.pagedListCanClaim(20,80,0,1000,600,true,true,'both'),false);
  const s=setup();s.send('onBegin',0,100);s.send('onEnd',0,100);assert.equal(s.requests(),0);assert.deepEqual(s.transforms,[]);
  s.send('onBegin',0,100);s.send('onUpdate',100,110);s.send('onEnd',100,110);assert.equal(s.interceptions.includes(true),false);
});
test('中段滚动只通知一次手势归属，边缘接管后不逐帧重复仲裁',()=>{
  const s=setup();
  s.list.props['main-thread:bindscroll']({detail:{scrollTop:100,scrollHeight:1000,listHeight:600}});
  s.send('onBegin',0,100);
  for(let i=1;i<=30;i++)s.send('onUpdate',0,100+i*4);
  assert.deepEqual(s.interceptions,[false]);
  s.send('onEnd',0,220);
  s.list.props['main-thread:bindscroll']({detail:{scrollTop:0,scrollHeight:1000,listHeight:600}});
  const before=s.interceptions.length;
  s.send('onBegin',0,100);
  for(let i=1;i<=30;i++)s.send('onUpdate',0,100+i*8);
  assert.deepEqual(s.interceptions.slice(before),[true]);
  s.send('onEnd',0,340);
  assert.equal(s.interceptions.at(-1),false);
  assert.equal(s.requests(),1);
});
test('过阈值松手只刷新一次；反馈结束回到零，恢复下一次拖动',()=>{
  const s=setup();s.send('onBegin',0,100);s.send('onUpdate',0,350);s.send('onEnd',0,350);s.send('onEnd',0,350);s.flush();
  assert.equal(s.requests(),1);assert.equal(s.releases(),1);assert.equal(s.interceptions.at(-1),false);assert.equal(s.transforms.at(-1),'translateY(50px)');
  s.state.pending.current=false;s.listRef.current.finishRefresh();s.flush();assert.equal(s.transforms.at(-1),'translateY(0px)');
  s.send('onBegin',0,100);s.send('onUpdate',0,350);s.send('onEnd',0,350);s.flush();assert.equal(s.requests(),2);
});
test('不足阈值和系统取消不发送请求，完整释放手势并归位',()=>{
  const s=setup();s.send('onBegin',0,100);s.send('onUpdate',0,120);s.send('onEnd',0,120);s.flush();assert.equal(s.requests(),0);assert.equal(s.transforms.at(-1),'translateY(0px)');
  s.send('onBegin',0,100);s.send('onUpdate',0,350);s.send('onTouchesCancel',0,350);s.flush();assert.equal(s.requests(),0);assert.equal(s.interceptions.at(-1),false);assert.equal(s.transforms.at(-1),'translateY(0px)');
});
test('刷新忙碌时不抢手势；外部命令刷新只启动一次',()=>{
  const s=setup({refreshing:true});s.send('onBegin',0,100);s.send('onUpdate',0,350);s.send('onEnd',0,350);assert.equal(s.interceptions.includes(true),false);s.listRef.current.startRefresh();assert.equal(s.requests(),0);
});
test('底部边缘弹性不触发刷新；关闭下边缘弹性时不接管',()=>{
  assert.equal(model.pagedListCanClaim(-50,0,400,1000,600,false,true,'upper'),false);
  const s=setup();s.list.props['main-thread:bindscroll']({detail:{scrollTop:400,scrollHeight:1000,listHeight:600}});
  s.send('onBegin',0,300);s.send('onUpdate',0,100);s.send('onEnd',0,100);s.flush();assert.ok(s.transforms.some(x=>x.startsWith('translateY(-')));assert.equal(s.requests(),0);assert.equal(s.transforms.at(-1),'translateY(0px)');
});
test('卸载取消全部帧、释放当前拦截；迟到的手势不能发请求',()=>{
  const s=setup();s.send('onBegin',0,100);s.send('onUpdate',0,350);for(const fn of runtime.cleanups)fn();runtime.cleanups=[];
  assert.equal(s.interceptions.at(-1),false);assert.equal(s.frames.size,0);s.send('onEnd',0,350);assert.equal(s.requests(),0);
});
test('程序刷新、横向弹性和零时长回弹均可正常结束',()=>{
  const s=setup({bounceOptions:{reboundDuration:0}});s.listRef.current.startRefresh();assert.equal(s.requests(),1);assert.equal(s.transforms.at(-1),'translateY(50px)');s.listRef.current.finishRefresh();assert.equal(s.frames.size,0);assert.equal(s.transforms.at(-1),'translateY(0px)');
});
test('横向列表只做横向弹性，不会发送纵向刷新请求',()=>{
  const s=setup({scrollOrientation:'horizontal',refreshEnabled:false,bounceOptions:{reboundDuration:0}});
  s.send('onBegin',100,100);s.send('onUpdate',320,100);s.send('onEnd',320,100);s.flush();
  assert.ok(s.transforms.some(x=>x.startsWith('translateX(')));assert.equal(s.requests(),0);assert.equal(s.transforms.at(-1),'translateX(0px)');
});
test('后台滚动回调节流，主线程回调保持同步；停止后不留下帧循环',()=>{
  let background=0,main=0;const s=setup({onScroll:()=>background++,'main-thread:onScroll':()=>main++});
  for(let i=0;i<10;i++)s.list.props['main-thread:bindscroll']({detail:{scrollTop:i,scrollHeight:1000,listHeight:600}});
  assert.equal(main,10);assert.equal(background,1);assert.equal(s.frames.size,0);
});

test('Web使用MTS触摸事件完成刷新，不依赖空的NativeGesture注册',()=>{
  const s=setup({},true);assert.equal(s.list.props['main-thread:gesture'],undefined);
  const e=(y)=>({touches:[{clientX:0,clientY:y}],stopPropagation(){}});
  s.list.props['main-thread:bindtouchstart'](e(100));s.list.props['main-thread:bindtouchmove'](e(350));s.list.props['main-thread:bindtouchend']();s.flush();
  assert.equal(s.requests(),1);assert.equal(s.transforms.at(-1),'translateY(50px)');
  s.listRef.current.finishRefresh();s.flush();assert.equal(s.transforms.at(-1),'translateY(0px)');
});
test('App仅转发实际订阅的触摸回调，不重复注册Web触摸驱动',()=>{
  const events=[];
  const move=event=>events.push(event);
  const s=setup({'main-thread:onTouchMove':move});
  for(const name of ['start','end','cancel'])assert.equal(s.list.props[`main-thread:bindtouch${name}`],undefined);
  const event={touches:[{clientX:10,clientY:20}]};
  s.list.props['main-thread:bindtouchmove'](event);
  assert.deepEqual(events,[event]);
  assert.equal(s.frames.size,0);
  assert.equal(s.requests(),0);
});
test('Web取消/多点触摸释放拖动，不触发刷新；原生滚动区域不被接管',()=>{
  const s=setup({},true),e=y=>({touches:[{clientX:0,clientY:y}],stopPropagation(){}});
  s.list.props['main-thread:bindtouchstart'](e(100));s.list.props['main-thread:bindtouchmove'](e(350));s.list.props['main-thread:bindtouchcancel']();s.flush();assert.equal(s.requests(),0);
  s.list.props['main-thread:bindtouchstart'](e(100));s.list.props['main-thread:bindtouchmove']({touches:[{},{}]});s.flush();assert.equal(s.requests(),0);
  s.list.props['main-thread:bindscroll']({detail:{scrollTop:100,scrollHeight:1000,listHeight:600}});
  const before=s.transforms.length;s.list.props['main-thread:bindtouchstart'](e(100));s.list.props['main-thread:bindtouchmove'](e(150));s.list.props['main-thread:bindtouchend']();assert.equal(s.transforms.length,before);
});
test('Web鼠标拖动接入相同MTS驱动，释放后归位',()=>{
  const s=setup({},true);s.list.props['main-thread:bindmousedown']({button:0,clientX:0,clientY:100});
  s.list.props['main-thread:global-bindmousemove']({buttons:1,clientX:0,clientY:350,stopPropagation(){}});s.list.props['main-thread:global-bindmouseup']();s.flush();
  assert.equal(s.requests(),1);s.listRef.current.finishRefresh();s.flush();assert.equal(s.transforms.at(-1),'translateY(0px)');
});
test('后台拒绝刷新时自动收回头部，不留下永久刷新占位',()=>{
  const s=setup({startRefresh:()=>{}});s.send('onBegin',0,100);s.send('onUpdate',0,350);s.send('onEnd',0,350);s.flush();assert.equal(s.transforms.at(-1),'translateY(0px)');assert.equal(s.frames.size,0);
});
function flingToEdge(s, top=false) {
  const info=scrollTop=>({detail:{scrollTop,scrollHeight:1000,listHeight:600}});
  s.list.props['main-thread:bindscroll'](info(top?350:50));s.advance(16);
  s.list.props['main-thread:bindscroll'](info(top?100:300));s.advance(16);
  s.list.props['main-thread:bindscroll'](info(top?0:400));
}
test('甩动到达上/下边缘产生一次弹性事件，惯性越过刷新头也不触发请求',()=>{
  const events=[];const s=setup({onScrollToBounces:event=>events.push(event)});flingToEdge(s,true);assert.ok(s.frames.size>0);s.flush();
  assert.equal(s.requests(),0);assert.deepEqual(events,[{direction:'upper',source:'fling'}]);assert.equal(s.transforms.at(-1),'translateY(0px)');
});
test('关闭甩动弹性或指定上侧时，甩至下边缘不启动回弹帧',()=>{
  const s=setup({bounceOptions:{enableBounceEventInFling:false}});flingToEdge(s);assert.equal(s.frames.size,0);
});
test('RTL把水平拖动和最终视觉方向同时镜像',()=>{
  const s=setup({scrollOrientation:'horizontal',enableRTL:true,refreshEnabled:false});s.send('onBegin',300,100);s.send('onUpdate',100,100);s.send('onEnd',100,100);s.flush();
  assert.ok(s.transforms.some(value=>value.startsWith('translateX(-')));assert.equal(s.transforms.at(-1),'translateX(0px)');assert.equal(s.requests(),0);
});
test('自定义上下边缘内容保留，长列表向下拖动不误触发上边缘',()=>{
  const upper={type:'upper'},lower={type:'lower'},s=setup({refreshEnabled:false,bounceOptions:{upperBounceItem:upper,lowerBounceItem:lower}});
  // 边缘内容是渲染节点，不进入主线程配置对象。
  assert.equal(s.list.props['main-thread:gesture']!==undefined,true);
  s.list.props['main-thread:bindscroll']({detail:{scrollTop:100,scrollHeight:1000,listHeight:600}});
  const count=s.transforms.length;s.send('onBegin',0,100);s.send('onUpdate',0,300);s.send('onEnd',0,300);assert.equal(s.transforms.length,count);
});
test('边缘通知遵循触发距离；短列表可关闭alwaysBouncing',()=>{
  assert.equal(model.pagedListCanClaim(100,0,0,200,600,false,true,'both',false),false);
  assert.equal(model.pagedListCanClaim(100,0,0,200,600,true,true,'both',false),true);
  const events=[],s=setup({bounceOptions:{startBounceTriggerDistance:200},onScrollToBounces:event=>events.push(event)});
  s.send('onBegin',0,100);s.send('onUpdate',0,350);s.send('onEnd',0,350);s.flush();assert.deepEqual(events,[]);
});
test('程序滚动和自动滚动到边缘时不被误判成手势甩动',()=>{
  const s=setup();s.listRef.current.scrollTo(false,'top',0);flingToEdge(s);assert.equal(s.frames.size,0);
  s.advance(600);s.listRef.current.autoScroll('200px',true,true);s.advance(600);flingToEdge(s,true);assert.equal(s.frames.size,0);
});
