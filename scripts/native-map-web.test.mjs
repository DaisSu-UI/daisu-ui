import {createPickerHarness} from './helpers/map-picker-harness.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';
import { registerMapElement, resolveBrowserMapAddress, resolveBrowserMapLocation } from '../packages/daisu-ui/dist/web/mapElement.js';
import { normalizeMapConfig } from '../packages/daisu-ui/dist/nativeElementModel.js';

const loadSource = async path => {
  const code = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
};
const locationClient = await loadSource('../apps/demo/src/lib/mapLocation.ts');
const pickerModel = await loadSource('../packages/daisu-ui/src/mapPickerModel.ts');
const browserLocation = await loadSource('../apps/demo/web/mapLocation.ts');

test('当前位置独立于相机，拒绝无效定位且不修改传入坐标', () => {
  const center = { latitude: 36.67, longitude: 117.13 };
  const userLocation = { latitude: 36.68, longitude: 117.14 };
  const config = normalizeMapConfig({ center, userLocation });
  assert.deepEqual(config.userLocation, userLocation);
  userLocation.latitude = 0;
  assert.equal(config.userLocation.latitude, 36.68);
  assert.deepEqual(config.center, center);
  assert.equal(normalizeMapConfig({ userLocation: { latitude: NaN, longitude: 117 } }).userLocation, undefined);
  assert.equal(normalizeMapConfig({}).userLocation, undefined);
});

test('MapView 所有查询半径受公开上限限制，非法输入归一化',()=>{
  const center={latitude:36.67,longitude:117.13};
  assert.equal(normalizeMapConfig({maxSearchRadius:500,query:{id:1,center,radius:10000}}).query.radius,500);
  assert.equal(normalizeMapConfig({maxSearchRadius:500,query:{id:1,center}}).query.radius,500);
  assert.equal(normalizeMapConfig({maxSearchRadius:1,query:{id:1,center,radius:-1}}).query.radius,100);
  assert.equal(normalizeMapConfig({maxSearchRadius:NaN,query:{id:1,center,radius:Infinity}}).query.radius,1500);
});

test('当前位置请求匹配异步回包，退出页面后忽略迟到结果', () => {
  const listeners = new Map(), sent = [], replies = [];
  const previous = { lynx: globalThis.lynx, NativeModules: globalThis.NativeModules };
  globalThis.lynx = { getJSModule: () => ({
    addListener: (name, listener) => listeners.set(name, listener),
    removeListener: name => listeners.delete(name),
  }) };
  globalThis.NativeModules = { FlutterBridge: { postMessage: (channel, value) => sent.push({ channel, ...JSON.parse(value) }) } };
  let cancel;
  try {
    cancel = locationClient.requestCurrentLocation(false, value => replies.push(value));
    assert.equal(sent[0].channel, 'host');
    assert.equal(sent[0].method, 'location.current');
    const listener = listeners.get('host.response');
    listener({ requestId: 'old', data: { latitude: 1, longitude: 2 } });
    assert.equal(replies.length, 0);
    listener({ requestId: sent[0].requestId, data: { latitude: 36.67, longitude: 117.13 } });
    assert.deepEqual(replies, [{ data: { latitude: 36.67, longitude: 117.13 } }]);
    assert.equal(listeners.size, 0);
    cancel = locationClient.requestCurrentLocation(false, value => replies.push(value));
    const late = listeners.get('host.response');
    cancel();
    late({ requestId: sent[1].requestId, data: { latitude: 30, longitude: 120 } });
    assert.equal(replies.length, 1);
    assert.equal(listeners.size, 0);
    assert.equal(sent.at(-1).method,'location.cancel');
    assert.equal(sent.at(-1).args.requestId,sent[1].requestId);
  } finally {
    cancel?.();
    Object.assign(globalThis, previous);
  }
});

test('最近地点计算工具保留服务列表顺序；无距离字段时按坐标计算', () => {
  const center = { latitude: 36.67, longitude: 117.13 };
  const places = [
    { id: 'far', name: '远处', address: '', latitude: 36.68, longitude: 117.13, distance: 1100 },
    { id: 'near', name: '近处', address: '', ...center, distance: 10 },
  ];
  assert.equal(pickerModel.nearestPlace(places, center).id, 'near');
  assert.deepEqual(places.map(place => place.id), ['far', 'near']);
  assert.equal(pickerModel.nearestPlace(places.map(({ distance, ...place }) => place), center).id, 'near');
  assert.equal(pickerModel.nearestPlace([], center), null);
});

test('H5 定位将 WGS-84 转为高德 GCJ-02，中国境外坐标保持原样', () => {
  const point = browserLocation.toAMapCoordinate(39.908823, 116.39747);
  assert.ok(Math.abs(point.latitude - 39.9102265) < 0.000001);
  assert.ok(Math.abs(point.longitude - 116.4037136) < 0.000001);
  assert.deepEqual(browserLocation.toAMapCoordinate(51.5, -0.12), { latitude: 51.5, longitude: -0.12 });
  assert.match(pickerModel.locationErrorMessage('Bad state: location_permission_denied'), /权限/);
});

test('实际选址页面首次与重复重定位刷新附近地点，手选不重查，旧列表回包不能覆盖定位', () => {
  const harness=createPickerHarness();
  const {render,nodes,map,locate,advance,locations}=harness;
  const point = { latitude: 36.69, longitude: 117.15 };
  render(); map().onReady(); render();
  assert.equal(locations.length, 1);
  assert.equal(nodes().filter(node => node.type === 'Loading').length, 1, '定位阶段只显示一个加载组件');
  assert.equal(map().query, undefined, '真实定位返回前不查询示例坐标');
  locations[0].callback({ data: { ...point, address: '定位完整地址' } }); render(); advance();
  const initialQuery = map().query;
  assert.equal(nodes().filter(node => node.type === 'Loading').length, 1, '查询附近地点时显示加载组件');
  assert.deepEqual(JSON.parse(JSON.stringify(initialQuery.center)), point);
  assert.deepEqual(JSON.parse(JSON.stringify(map().userLocation)), point);
  const places = [
    { id: 'far', name: '远', address: '', latitude: 36.7, longitude: 117.15, distance: 1000 },
    { id: 'near', name: '近', address: '', ...point, distance: 5 },
  ];
  map().onPlaces({ requestId: initialQuery.id, places }); render();
  const rows = () => nodes().filter(node => node.props?.className === 'ui-map-picker-place-row');
  const checked = row => row.props.children[1]?.props?.style?.opacity === 1;
  assert.deepEqual(rows().map(checked), [true, false, false]);
  rows()[1].props.bindtap(); render(); advance();
  assert.equal(map().query, undefined, '手选只移动标点，不发新查询');
  assert.equal(map().center.latitude, 36.7);
  assert.deepEqual(JSON.parse(JSON.stringify(map().userLocation)), point, '选中 POI 不得移动真实位置蓝点');
  assert.deepEqual(rows().map(checked), [false, true, false]);
  locate(); render();
  assert.equal(rows().length, 0, '重定位立即清空旧列表');
  map().onPlaces({ requestId: initialQuery.id, places }); render();
  assert.equal(rows().length, 0, '旧回包不能恢复旧列表');
  locations[1].callback({ data: { ...point, address: '定位完整地址' } }); render(); advance();
  assert.equal(map().center.latitude, point.latitude);
  assert.ok(map().query.id > initialQuery.id, '同一 GPS 坐标也必须重新查询');
  map().onPlaces({ requestId: map().query.id, places }); render();
  assert.deepEqual(rows().map(checked), [true, false, false]);
  const search=()=>nodes().find(node=>node.type==='Search')?.props;
  harness.setOptions({searchRadius:800,maxSearchRadius:1000});
  search().onSearch({value:'医院'});render();
  assert.equal(map().query.radius,800);
  harness.setOptions({searchRadius:800,maxSearchRadius:500});
  assert.equal(map().query.radius,500,'降低上限后重新发起受限查询');
  harness.setOptions({hideSearch:true,searchRadius:800,maxSearchRadius:500});
  assert.equal(search(),undefined,'隐藏搜索框不保留输入区域');
  assert.equal(map().query.keyword,'','隐藏搜索框后清除关键词过滤');
  assert.equal(map().query.radius,500,'附近查询同样遵守半径上限');
  const current=map().query;
  map().onPlaces({requestId:current.id,places});render();
  assert.equal(rows().length,3,'隐藏搜索框后仍显示当前位置和附近地点');
  rows()[0].props.bindtap();render();
  assert.equal(map().query,undefined,'隐藏搜索框后仍可手动选址');
  harness.cleanup();
  assert.equal(locations.at(-1).active, false, '退出页面释放定位监听');
});

// 验证浏览器桥的坐标、相机和异步生命周期；不代替真实高德服务验收。
test('高德浏览器桥保留选点视野、拒绝旧查询结果并释放地图', async () => {
  const dom = new JSDOM('<html><head></head><body></body></html>', { url: 'http://localhost/' });
  // jsdom 不会为 ShadowRoot 内的 iframe 创建浏览上下文，补上独立文档夹具。
  const frameDocuments = new WeakMap(), frameWindows = [];
  const context = frame => {
    if (!frameDocuments.has(frame)) {
      const nested = new JSDOM('<html><head></head><body></body></html>', { url: 'http://localhost/' });
      frameDocuments.set(frame, nested); frameWindows.push(nested.window);
    }
    return frameDocuments.get(frame);
  };
  Object.defineProperty(dom.window.HTMLIFrameElement.prototype, 'contentDocument', { get() { return context(this).window.document; } });
  Object.defineProperty(dom.window.HTMLIFrameElement.prototype, 'contentWindow', { get() { return context(this).window; } });
  const saved = new Map();
  for (const name of ['window', 'document', 'HTMLElement', 'HTMLStyleElement', 'HTMLLinkElement', 'MutationObserver', 'CustomEvent', 'customElements', 'ResizeObserver']) {
    saved.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: name === 'ResizeObserver' ? class { observe() {} disconnect() {} } : dom.window[name] });
  }
  try {
    const maps = [], searches = [], observers = [], markers = [], geocodes = [];
    globalThis.ResizeObserver = class { constructor(callback) { observers.push(callback); } observe() {} disconnect() {} };
    const position = (longitude, latitude) => ({ getLng: () => longitude, getLat: () => latitude });
    class MapStub {
      listeners = new Map(); moves = []; destroyed = false;
      constructor(container, options) { assert.equal(container.getRootNode(),container.ownerDocument,'SDK 容器不得处在 ShadowRoot'); this.center = position(...options.center); this.zoom = options.zoom; maps.push(this); }
      on(name, callback) { this.listeners.set(name, callback); }
      getCenter() { return this.center; } getZoom() { return this.zoom; }
      setZoomAndCenter(zoom, center) { this.zoom = zoom; this.center = position(...center); this.moves.push(center); }
      setPitch() {} setRotation() {} setMapStyle() {} setStatus() {} resize() { this.resizes=(this.resizes??0)+1; }
      destroy() { this.destroyed = true; }
    }
    const fakeSDK = { Map: MapStub, Geocoder:class{getAddress(point,callback){geocodes.push({point,callback});}}, Marker: class {
      constructor(options) { this.options = options; markers.push(this); }
      setMap(map) { this.map = map; }
      on() {}
    }, PlaceSearch: class {
      constructor(options) { this.options=options; }
      searchNearBy(keyword, center, radius, callback) { searches.push({ keyword, center, radius, callback, options:this.options }); }
    } };
    registerMapElement();
    const missing = document.createElement('daisu-map'), errors = [];
    missing.addEventListener('mapevent', event => errors.push(event.detail));
    document.body.append(missing);
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.match(errors[0].message, /Web Key/);
    assert.equal(maps.length, 0);
    missing.remove();
    await new Promise(resolve => setTimeout(resolve, 0));

    registerMapElement({ key: 'fixture-web-key', securityJsCode: 'fixture-security-code' });
    const element = document.createElement('daisu-map'), events = [];
    let width=0,height=0;
    element.getBoundingClientRect=()=>({width,height});
    element.addEventListener('mapevent', event => events.push(event.detail));
    const config = { center: { latitude: 36.6726, longitude: 117.1322 }, zoom: 16 };
    const update = value => element.setAttribute('map-config', JSON.stringify({ ...config, ...value }));
    update({}); document.body.append(element);
    await new Promise(resolve => setTimeout(resolve, 0));
    const frame=element.shadowRoot.querySelector('iframe');
    frame.contentWindow.AMap=fakeSDK;
    const script=frame.contentDocument.querySelector('script');
    assert.ok(script,'SDK 应加载到独立文档中');
    script.dispatchEvent(new frame.contentWindow.Event('load'));
    await new Promise(resolve=>setTimeout(resolve,0));
    assert.equal(maps.length,0,'隐藏页或首次布局前的零尺寸容器不应初始化地图');
    width=430;height=320;observers.at(-1)();
    const map = maps[0];
    assert.equal(map.moves.length,0,'地图 complete 前不下发相机命令');
    map.listeners.get('complete')({});
    assert.equal(events.at(-1).type, 'ready');
    assert.equal(events.at(-1).longitude, 117.1322);
    assert.equal(events.at(-1).latitude, 36.6726);
    assert.equal(element.shadowRoot.querySelector('.status').hidden, true);
    const resolved=resolveBrowserMapAddress(config.center);
    assert.deepEqual(geocodes[0].point,[117.1322,36.6726]);
    geocodes[0].callback('complete',{regeocode:{formattedAddress:'  真实坐标对应完整地址  '}});
    assert.equal(await resolved,'真实坐标对应完整地址');
    const failedAddress=resolveBrowserMapAddress(config.center);
    geocodes[1].callback('error','NETWORK_ERROR');
    assert.equal(await failedAddress,undefined,'地址服务失败不能制造地址或导致地图报错');
    const resolvedName=resolveBrowserMapLocation(config.center);
    geocodes[2].callback('complete',{regeocode:{formattedAddress:'完整地址',aois:[{name:'附近A座',distance:5},{name:'坐标所在园区',distance:0}]}});
    assert.equal((await resolvedName).name,'坐标所在园区');
    const streetName=resolveBrowserMapLocation(config.center);
    geocodes[3].callback('complete',{regeocode:{formattedAddress:'完整地址',aois:[{name:'附近A座',distance:5}],addressComponent:{streetNumber:{street:'舜华西路',number:'1768号'}}}});
    assert.equal((await streetName).name,'舜华西路1768号','不使用附近楼栋名称冒充所在位置');
    const poiName=resolveBrowserMapLocation(config.center);
    geocodes[4].callback('complete',{regeocode:{formattedAddress:'完整地址',pois:[{id:'b',name:'齐鲁软件园大厦B座',distance:5}]}});
    const namedPoi=await poiName; assert.equal(namedPoi.name,'齐鲁软件园大厦B座'); assert.equal(namedPoi.poiId,'b'); assert.equal(namedPoi.geocoding.pois[0].distance,5);


    const userLocation = { latitude: 36.673, longitude: 117.133 };
    const beforeLocation = map.moves.length;
    update({ userLocation });
    const userMarker = markers.at(-1);
    assert.deepEqual(userMarker.options.position, [117.133, 36.673]);
    assert.equal(userMarker.options.clickable, false);
    assert.equal(userMarker.map, map);
    assert.equal(map.moves.length, beforeLocation, '仅更新位置蓝点不应改变相机');
    update({ userLocation, center: { latitude: 36.674, longitude: 117.134 } });
    assert.equal(markers.length, 1, '改变相机不能重建或移动蓝点');
    assert.deepEqual(userMarker.options.position, [117.133, 36.673]);
    update({});
    assert.equal(userMarker.map, null, '清空定位必须移除蓝点');

    map.center = position(117.14, 36.68);
    map.listeners.get('dragstart')({}); map.listeners.get('moveend')({});
    assert.equal(events.at(-1).type, 'select');
    assert.equal(events.at(-1).longitude, 117.14);
    const moves = map.moves.length,resizes=map.resizes??0;
    width=0;height=0;observers.at(-1)();
    assert.equal(map.resizes??0,resizes,'路由隐藏后不得用零尺寸 resize 地图');
    width=430;height=320;observers.at(-1)();
    assert.equal(map.resizes,resizes+1);
    update({ pitch: 48, dark: true, query: { id: 1, center: config.center } });
    update({ pitch: 0, query: { id: 2, center: config.center, keyword: '软件园' } });
    assert.equal(map.moves.length, moves, '切主题、倾斜和查询不能把已拖动的相机移回初始点');
    assert.deepEqual(searches[0].center, [117.1322, 36.6726], 'GCJ-02 直接交给高德，不重复转换');
    searches[0].callback('no_data', {});
    assert.equal(events.filter(event => event.type === 'places').length, 0, '旧查询结果应丢弃');
    searches[1].callback('complete', { poiList: { pois: [{ id: 'poi-1', name: '软件园', address: '舜华路', distance: 60, location: position(117.1322, 36.6726) }] } });
    assert.equal(events.at(-1).requestId, 2);
    assert.equal(events.at(-1).places[0].distance, 60);
    update({query:{id:4,center:config.center,page:2,pageSize:10},reverseQuery:{id:41,center:config.center}});
    assert.equal(searches.at(-1).options.pageIndex,2);
    assert.equal(searches.at(-1).options.pageSize,10);
    searches.at(-1).callback('complete',{poiList:{count:25,pois:[{id:'page2',name:'第二页地点',location:position(117.1322,36.6726)}]}});
    assert.equal(events.at(-1).page,2);assert.equal(events.at(-1).total,25);assert.equal(events.at(-1).hasMore,true);
    const reverse=geocodes.at(-1);
    reverse.callback('complete',{regeocode:{formattedAddress:'地图中心完整地址',addressComponent:{province:'山东省',city:'济南市',district:'历下区',adcode:'370102',streetNumber:{street:'舜华路',number:'100号'}}}});
    await new Promise(resolve=>setTimeout(resolve,0));
    assert.equal(events.at(-1).type,'address');assert.equal(events.at(-1).requestId,41);
    assert.equal(events.at(-1).result.name,'舜华路100号');assert.equal(events.at(-1).result.addressComponents.adcode,'370102');
    update({reverseQuery:{id:42,center:config.center}});const stale=geocodes.at(-1);
    update({reverseQuery:{id:43,center:config.center}});const current=geocodes.at(-1);
    const before=events.filter(event=>event.type==='address').length;
    stale.callback('complete',{regeocode:{formattedAddress:'旧地址'}});
    current.callback('complete',{regeocode:{formattedAddress:'新地址'}});
    await new Promise(resolve=>setTimeout(resolve,0));
    assert.equal(events.filter(event=>event.type==='address').length,before+1);
    assert.equal(events.at(-1).result.address,'新地址');
    update({ query: { id: 3, center: config.center } });
    update({ userLocation, query: { id: 3, center: config.center } });
    const lastUserMarker = markers.at(-1);
    element.remove();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(map.destroyed, true);
    assert.equal(await resolveBrowserMapAddress(config.center),undefined,'卸载后不使用已释放地图的 SDK');
    assert.equal(lastUserMarker.map, null, '卸载地图释放蓝点');
    const count = events.length;
    searches.at(-1).callback('no_data', {});
    assert.equal(events.length, count, '卸载后不得回传查询结果');
  } finally {
    for (const window of frameWindows) window.close();
    dom.window.close();
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
});
