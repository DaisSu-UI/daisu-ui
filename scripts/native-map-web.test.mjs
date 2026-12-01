import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { registerMapElement } from '../packages/daisu-ui/dist/web/mapElement.js';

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
    const maps = [], searches = [], observers = [];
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
    const fakeSDK = { Map: MapStub, Marker: class {}, PlaceSearch: class {
      searchNearBy(keyword, center, radius, callback) { searches.push({ keyword, center, radius, callback }); }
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
    update({ query: { id: 3, center: config.center } });
    element.remove();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(map.destroyed, true);
    const count = events.length;
    searches[2].callback('no_data', {});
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
