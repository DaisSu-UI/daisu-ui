import { designColors } from '../designTokens.js';
import { colorChannels, colorHex } from '../colorModel.js';
import { normalizeMapConfig, validCoordinate } from '../nativeElementModel.js';
import type { MapConfig, MapCoordinate, MapPlace, MapQuery, MapSignal, MapAddressComponents, MapReverseQuery } from '../nativeElementModel.js';
import { matchMapLocation } from '../mapLocationMatch.js';
import type { MapLocationCandidate, MapLocationGeocoding } from '../mapLocationMatch.js';

/** 仅在浏览器宿主入口配置，不传入 ReactLynx Bundle。 */
export type BrowserMapOptions = { key?: string; securityJsCode?: string; serviceHost?: string };
type LngLat = { getLat(): number; getLng(): number };
type MapEvent = { lnglat?: LngLat };
interface WebMap {
  on(name: string, callback: (event: MapEvent) => void): void;
  getCenter(): LngLat;
  getZoom(): number;
  setZoomAndCenter(zoom: number, center: number[], immediately?: boolean): void;
  setPitch(pitch: number, immediately?: boolean): void;
  setRotation(rotation: number, immediately?: boolean): void;
  setMapStyle(style: string): void;
  setStatus(status: Record<string, boolean>): void;
  resize(): void;
  destroy(): void;
}
interface WebMarker {
  on(name: string, callback: () => void): void;
  getPosition(): LngLat;
  setMap(map: WebMap | null): void;
}
type POI = { id: string; name: string; address?: string; pname?: string; cityname?: string; adname?: string; adcode?: string; distance?: number; location?: LngLat };
type SearchResult = { info?: string; poiList?: { pois?: POI[]; count?: number } };
type ReversePoint = LngLat | MapCoordinate | {lat:number;lng:number} | string;
type ReversePOI = {id?:string;name:string;distance?:number|string;typecode?:string;type?:string;parent?:string;location?:ReversePoint;children?:ReversePOI[]};
type ReverseAddress = { formattedAddress?: string; aois?: (ReversePOI & {area?:number|string})[]; pois?:ReversePOI[]; addressComponent?: Omit<MapAddressComponents, 'streetNumber'> & {building?:string|{name?:string};street?:string;streetNumber?:string|{street?:string;number?:string}} };
type BrowserLocationDetail = {addressComponents?:MapAddressComponents;name?:string;address?:string;poiId?:string;geocoding?:MapLocationGeocoding};
const reverseNumber = (value?: number|string) => value !== undefined && String(value).trim() !== '' && Number.isFinite(Number(value)) ? Number(value) : undefined;
function reversePoint(value?: ReversePoint): Partial<MapCoordinate> {
  if(typeof value==='string') {const [lng,lat]=value.split(',');return {latitude:reverseNumber(lat),longitude:reverseNumber(lng)};}
  if(!value) return {};
  if('getLat' in value) return {latitude:value.getLat(),longitude:value.getLng()};
  return 'latitude' in value ? value : {latitude:value.lat,longitude:value.lng};
}
function reverseCandidate(value: ReversePOI, parentId?:string): MapLocationCandidate {
  return {id:value.id,name:value.name,...reversePoint(value.location),distance:reverseNumber(value.distance),typeCode:value.typecode || value.type,parentId:parentId || value.parent};
}
interface MapSDK {
  Geocoder?: new (options: Record<string, unknown>) => {
    getAddress(point: number[], callback: (status: string, result: { regeocode?: ReverseAddress } | string) => void): void;
  };
  Map: new (container: HTMLElement, options: Record<string, unknown>) => WebMap;
  Marker: new (options: Record<string, unknown>) => WebMarker;
  PlaceSearch: new (options: Record<string, unknown>) => {
    searchNearBy(keyword: string, center: number[], radius: number, callback: (status: string, result: SearchResult | string) => void): void;
  };
}
let options: BrowserMapOptions = {};
const activeSDKs = new Map<object, MapSDK>();
/** 使用已就绪地图的 SDK 和安全配置解析 GCJ-02 地址；失败保留坐标，由宿主决定提示。 */
export function resolveBrowserMapAddress(point: MapCoordinate): Promise<string | undefined> {
  return resolveBrowserMapLocation(point).then(result => result?.address);
}
/** 使用逆地理地点名称与对应 POI 标识，不使用定位 SDK 的附近描述。 */
export function resolveBrowserMapLocation(point: MapCoordinate & {accuracy?:number}): Promise<BrowserLocationDetail | undefined> {
  return resolveWithSDK(point, [...activeSDKs.values()].at(-1));
}
function resolveWithSDK(point: MapCoordinate & {accuracy?:number}, sdk?:MapSDK, match = true): Promise<BrowserLocationDetail | undefined> {
  if (!validCoordinate(point) || !sdk?.Geocoder) return Promise.resolve(undefined);
  return new Promise(resolve => {
    let settled = false;
    const finish = (value?: BrowserLocationDetail) => {
      if (settled) return;
      settled = true; clearTimeout(timeout); resolve(value);
    };
    const timeout = setTimeout(() => finish(), 8000);
    try {
      new sdk.Geocoder!({extensions:'all'}).getAddress([point.longitude,point.latitude], (status,result) => {
        const value=status==='complete' && typeof result!=='string' ? result.regeocode : undefined;
        if(!value){finish();return;}
        const component=value.addressComponent,street=component?.streetNumber,building=component?.building;
        const buildingName=(typeof building==='string'?building:building?.name)?.trim();
        const streetName=typeof street==='string'?[component?.street,street]:[street?.street,street?.number];
        const geocoding:MapLocationGeocoding={buildingName,
          pois:(value.pois??[]).flatMap(poi=>[reverseCandidate(poi),...(poi.children??[]).map(child=>reverseCandidate(child,poi.id))]),
          areas:(value.aois??[]).map(area=>({...reverseCandidate(area),area:reverseNumber(area.area)}))};
        const name=buildingName || streetName.filter(Boolean).join('').trim() || undefined;
        finish({...(match ? matchMapLocation({...point,name,geocoding}) : {name}),address:value.formattedAddress?.trim() || undefined,geocoding,
          addressComponents:{province:component?.province,city:component?.city,district:component?.district,adcode:component?.adcode,township:component?.township,
            street:typeof street==='object'?street?.street:component?.street,streetNumber:typeof street==='object'?street?.number:street}});
      });
    } catch { finish(); }
  });
}
function loadSDK(doc: Document, frameWindow: Window): Promise<MapSDK> {
  if (!options.key?.trim()) return Promise.reject(Error('尚未配置高德 Web Key，请在 H5 的 .env.local 中配置 PUBLIC_AMAP_JS_KEY'));
  if (!options.securityJsCode?.trim() && !options.serviceHost?.trim()) return Promise.reject(Error('尚未配置高德 JSAPI 安全密钥或安全代理'));
  const host = frameWindow as unknown as { AMap?: MapSDK; _AMapSecurityConfig?: BrowserMapOptions };
  if (host.AMap?.PlaceSearch) return Promise.resolve(host.AMap);
  return new Promise<MapSDK>((resolve, reject) => {
    host._AMapSecurityConfig = options.serviceHost ? { serviceHost: options.serviceHost } : { securityJsCode: options.securityJsCode };
    const script = doc.createElement('script');
    const params = new URLSearchParams({ v: '2.0', key: options.key!, plugin: 'AMap.PlaceSearch,AMap.Geocoder' });
    script.src = `https://webapi.amap.com/maps?${params}`;
    script.async = true;
    const fail = (message: string) => { clearTimeout(timeout); script.remove(); reject(Error(message)); };
    const timeout = setTimeout(() => fail('高德 JSAPI 加载超时，请检查网络与 Web Key 配置'), 20000);
    script.onload = () => {
      clearTimeout(timeout);
      if (host.AMap?.PlaceSearch) resolve(host.AMap);
      else fail('高德 JSAPI 初始化失败，请核对 Web Key、安全配置与域名白名单');
    };
    script.onerror = () => fail('高德 JSAPI 加载失败，请检查 webapi.amap.com 的网络连接');
    doc.head.append(script);
  });
}
const pin = '<svg viewBox="0 0 32 52" width="32" height="52"><path d="M16 28V50" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="16" r="14" fill="currentColor"/><circle cx="16" cy="16" r="7" fill="#fff"/></svg>';
const markerPin = '<svg viewBox="0 0 32 44" width="32" height="44"><path fill="currentColor" stroke="#fff" stroke-width="2" d="M16 42L3 21C-8-7 40-7 29 21Z"/><circle cx="16" cy="14" r="5" fill="#fff"/></svg>';
// 箭头固定朝屏幕上方，仅作视觉样式，不代表设备朝向。
const locationDot = '<svg viewBox="0 0 32 40" width="32" height="40" aria-label="我的位置"><circle cx="16" cy="20" r="14" fill="#1677ff" fill-opacity=".16"/><path d="M16 1L22 10L16 7L10 10Z" fill="#1677ff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><circle cx="16" cy="20" r="8" fill="#1677ff" stroke="#fff" stroke-width="3"/></svg>';
const point = (value: LngLat): MapCoordinate => ({ latitude: value.getLat(), longitude: value.getLng() });

export function registerMapElement(config: BrowserMapOptions = {}) {
  if (config.key) options = { ...config };
  if (customElements.get('daisu-map')) return;
  class BrowserMap extends HTMLElement {
    static observedAttributes = ['map-config'];
    private config?: MapConfig;
    private map?: WebMap;
    private loaded = false;
    private failed = false;
    private sdk?: MapSDK;
    private markers: WebMarker[] = [];
    private userMarker?: WebMarker;
    private encodedUserLocation = '';
    private camera = '';
    private angle = '';
    private appearance?: boolean;
    private encodedMarkers = '';
    private queryId?: number;
    private reverseId?: number;
    private queryTimer?: ReturnType<typeof setTimeout>;
    private observer?: ResizeObserver;
    private frameGeneration = 0;
    private announced = false;
    private readyTimer?: ReturnType<typeof setTimeout>;
    private generation = 0;
    private gesture = false;
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.shadowRoot!.innerHTML = `<style>[hidden]{display:none!important}:host{display:block;position:relative;overflow:hidden;background:#edf0ec}.stage{position:absolute;inset:0;border:0;width:100%;height:100%;display:block}.pin{position:absolute;left:50%;top:50%;width:32px;height:52px;transform:translate(-50%,-100%);pointer-events:none;z-index:180;filter:drop-shadow(0 2px 3px #0003)}.status{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font:12px/20px sans-serif;color:#59636b;pointer-events:none;z-index:190}.stage .amap-logo,.stage .amap-copyright{visibility:visible!important}</style><iframe class="stage" title="高德地图"></iframe><div class="pin" hidden>${pin}</div><div class="status">正在加载高德地图…</div>`;

    }
    connectedCallback() {
      if (this.map) return;
      ++this.generation;
      this.status('正在加载高德地图…');
      this.configure();
      const frame = this.shadowRoot!.querySelector<HTMLIFrameElement>('iframe')!;
      frame.addEventListener('load', () => this.startFrame(), { once: true });
      this.startFrame();
    }
    private startFrame() {
      const generation = this.generation;
      if (this.frameGeneration === generation || !this.isConnected) return;
      const frame = this.shadowRoot!.querySelector<HTMLIFrameElement>('iframe')!;
      const doc = frame.contentDocument, frameWindow = frame.contentWindow;
      if (!doc || !frameWindow) return;
      this.frameGeneration = generation;
      // 高德会遍历到 document.body 计算坐标；独立文档避开 Lynx Web 的 ShadowRoot。
      doc.open();
      doc.write('<!doctype html><html><head><meta charset="utf-8"><style>html,body,#map{width:100%;height:100%;margin:0;overflow:hidden}#map{position:absolute;top:0;left:0}</style></head><body><div id="map"></div></body></html>');
      doc.close();
      for (const name of ['pointerdown', 'mousedown', 'touchstart', 'wheel', 'keydown']) doc.addEventListener(name, () => { if (this.config?.gestures) this.gesture = true; }, { passive: true });
      void loadSDK(doc, frameWindow).then(sdk => {
        if (!this.isConnected || generation !== this.generation) return;
        this.sdk = sdk;
        this.observer = new ResizeObserver(() => this.updateSize());
        this.observer.observe(this);
        this.updateSize();
      }).catch(error => {
        if (generation !== this.generation || !this.isConnected) return;
        const message = String(error.message ?? error);
        this.status(message);
        this.emit({ type: 'error', message });
      });
    }
    private updateSize() {
      if (!this.isConnected || !this.sdk || this.failed) return;
      const bounds = this.getBoundingClientRect();
      const width = this.clientWidth || bounds.width, height = this.clientHeight || bounds.height;
      // 路由会保留隐藏页；零尺寸时不能初始化/resize 高德，避免 Pixel/LngLat NaN。
      if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return;
      const stage = this.shadowRoot!.querySelector<HTMLIFrameElement>('iframe')!;
      stage.style.width = `${width}px`;
      stage.style.height = `${height}px`;
      try {
        if (this.map) {
          if (this.loaded) { this.map.resize(); this.apply(); if (!this.announced) { this.announced = true; this.emitPosition('ready'); } }
          return;
        }
        const value = this.config ?? normalizeMapConfig({});
        const container = stage.contentDocument?.getElementById('map');
        if (!container) return;
        this.map = new this.sdk.Map(container, {
          center: [value.center.longitude, value.center.latitude], zoom: value.zoom,
          viewMode: '3D', pitch: value.pitch, rotation: value.bearing, zooms: [3, 20],
          resizeEnable: false, animateEnable: false, showBuildingBlock: true,
          mapStyle: value.dark ? 'amap://styles/dark' : 'amap://styles/normal',
        });
        this.readyTimer = setTimeout(() => { if (!this.loaded && this.isConnected) { const message = '高德地图初始化超时，请检查网络或 Key 权限'; this.status(message); this.emit({ type: 'error', message }); } }, 20000);
        this.map.on('complete', () => {
          if (this.sdk && this.isConnected) activeSDKs.set(this, this.sdk);
          if (!this.isConnected || !this.map) return;
          clearTimeout(this.readyTimer);
          this.loaded = true;
          this.status();
          this.updateSize();
        });
        this.map.on('dragstart', () => { this.gesture = true; });
        for (const name of ['moveend', 'zoomend', 'rotateend']) this.map.on(name, () => {
          this.emitPosition('regionchange', undefined, this.gesture ? 'gesture' : 'programmatic');
          if (this.gesture && this.config?.selectable) this.emitPosition('select', undefined, 'gesture');
          this.gesture = false;
        });
        this.map.on('click', event => {
          if (!event.lnglat || !this.config?.selectable || !this.map || !this.loaded) return;
          const position = point(event.lnglat);
          if (!validCoordinate(position)) return;
          this.map.setZoomAndCenter(this.map.getZoom(), [position.longitude, position.latitude], true);
          this.emitPosition('select', event.lnglat, 'tap');
        });
      } catch (error) {
        this.failed = true;
        const message = error instanceof Error ? error.message : String(error);
        this.status(message);
        this.emit({ type: 'error', message });
      }
    }
    disconnectedCallback() {
      queueMicrotask(() => {
        if (this.isConnected) return;
        this.generation++;
        clearTimeout(this.queryTimer);
        clearTimeout(this.readyTimer);
        this.observer?.disconnect();
        this.markers.forEach(marker => marker.setMap(null));
        this.markers = [];
        this.userMarker?.setMap(null);
        this.userMarker = undefined;
        this.encodedUserLocation = '';
        activeSDKs.delete(this);
        this.map?.destroy();
        this.map = undefined;
        this.loaded = this.failed = this.announced = false;
        this.sdk = undefined;
        const frame = this.shadowRoot!.querySelector<HTMLIFrameElement>('iframe')!;
        frame.src = 'about:blank';
        this.camera = this.angle = this.encodedMarkers = '';
        this.appearance = undefined;
        this.queryId = undefined;
        this.reverseId = undefined;
      });
    }
    attributeChangedCallback() { this.configure(); }
    private status(message?: string) {
      const node = this.shadowRoot!.querySelector<HTMLElement>('.status')!;
      node.textContent = message ?? '';
      node.hidden = !message;
    }
    private configure() {
      try { this.config = normalizeMapConfig(JSON.parse(this.getAttribute('map-config') || '{}')); this.apply(); }
      catch { this.emit({ type: 'error', message: '地图参数无效' }); }
    }
    private apply() {
      const { map, config, sdk } = this;
      if (!map || !config || !sdk || !this.loaded) return;
      const bounds = this.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      const configuredColor = this.ownerDocument?.defaultView?.getComputedStyle?.(this).getPropertyValue('--cso-ui-primary').trim() ?? '';
      const channels = colorChannels(configuredColor);
      const markerColor = channels ? colorHex(channels) : designColors[config.dark ? 'dark' : 'light']['--cso-ui-brand'];
      const pinElement = this.shadowRoot!.querySelector<HTMLElement>('.pin')!;
      pinElement.style.color = markerColor;
      pinElement.hidden = !config.selectable;
      const camera = JSON.stringify([config.center, config.zoom]);
      if (camera !== this.camera) {
        this.camera = camera;
        this.gesture = false;
        map.setZoomAndCenter(config.zoom, [config.center.longitude, config.center.latitude], true);
      }
      const angle = JSON.stringify([config.pitch, config.bearing]);
      if (angle !== this.angle) { this.angle = angle; map.setPitch(config.pitch, true); map.setRotation(config.bearing, true); }
      if (config.dark !== this.appearance) { this.appearance = config.dark; map.setMapStyle(config.dark ? 'amap://styles/dark' : 'amap://styles/normal'); }
      map.setStatus({ dragEnable: config.gestures, zoomEnable: config.gestures, rotateEnable: config.gestures, pitchEnable: config.gestures, keyboardEnable: config.gestures, doubleClickZoom: config.gestures, scrollWheel: config.gestures });
      const encoded = JSON.stringify([config.markers, markerColor]);
      if (encoded !== this.encodedMarkers) {
        this.encodedMarkers = encoded;
        this.markers.forEach(marker => marker.setMap(null));
        this.markers = config.markers.map(item => {
          const marker = new sdk.Marker({ position: [item.longitude, item.latitude], title: item.title, draggable: item.draggable, anchor: 'bottom-center', content: markerPin.replaceAll('currentColor', markerColor) });
          marker.setMap(map);
          marker.on('click', () => this.emitPosition('markertap', marker.getPosition(), 'marker', item.id));
          marker.on('dragend', () => { this.emitPosition('markerdragend', marker.getPosition(), 'marker', item.id); if (this.config?.selectable) this.emitPosition('select', marker.getPosition(), 'marker', item.id); });
          return marker;
        });
      }
      const userLocation = JSON.stringify(config.userLocation ?? null);
      if (userLocation !== this.encodedUserLocation) {
        this.encodedUserLocation = userLocation;
        this.userMarker?.setMap(null);
        this.userMarker = config.userLocation ? new sdk.Marker({
          position: [config.userLocation.longitude, config.userLocation.latitude],
          anchor: 'center', content: locationDot, clickable: false, bubble: false, zIndex: 200,
        }) : undefined;
        this.userMarker?.setMap(map);
      }
      if (config.query && config.query.id !== this.queryId) this.search(config.query);
      if (!config.query) { this.queryId = undefined; clearTimeout(this.queryTimer); }
      if (config.reverseQuery && config.reverseQuery.id !== this.reverseId) this.reverse(config.reverseQuery);
      if (!config.reverseQuery) this.reverseId = undefined;
    }
    private reverse(query:MapReverseQuery) {
      this.reverseId = query.id;
      const generation = this.generation;
      void resolveWithSDK(query.center, this.sdk, false).then(result => {
        if (!this.isConnected || generation !== this.generation || this.reverseId !== query.id) return;
        this.emit({type:'address',requestId:query.id,center:query.center,
          ...(result ? {result} : {message:'地点名称解析失败，请重试'})});
      });
    }
    private search(query: MapQuery) {
      this.queryId = query.id;
      clearTimeout(this.queryTimer);
      const generation = this.generation;
      let settled = false;
      const finish = (places: MapPlace[], message?: string, total?:number) => {
        if (settled || !this.isConnected || generation !== this.generation || query.id !== this.queryId) return;
        settled = true; clearTimeout(this.queryTimer);
        this.emit({ type: 'places', requestId: query.id, places, message, page:query.page ?? 1, total, hasMore: total === undefined ? places.length >= (query.pageSize ?? 20) : (query.page ?? 1)*(query.pageSize ?? 20)<total });
      };
      this.queryTimer = setTimeout(() => finish([], '高德地点查询超时，请重试'), 20000);
      const search = new this.sdk!.PlaceSearch({ pageSize: query.pageSize ?? 20, pageIndex: query.page ?? 1, extensions: 'all', autoFitView: false });
      search.searchNearBy(query.keyword ?? '', [query.center.longitude, query.center.latitude], query.radius ?? 1500, (status, result) => {
        if (status === 'no_data') { finish([],undefined,0); return; }
        if (status !== 'complete' || typeof result === 'string') { finish([], `高德地点查询失败：${typeof result === 'string' ? result : result?.info ?? status}`); return; }
        finish((result.poiList?.pois ?? []).flatMap(item => {
          if (!item.location) return [];
          const location = point(item.location), distance = Number(item.distance);
          if (!Number.isFinite(location.latitude) || !Number.isFinite(location.longitude)) return [];
          return [{ ...location, id: item.id, name: item.name, addressComponents:{province:item.pname,city:item.cityname,district:item.adname,adcode:item.adcode}, address: [item.pname, item.cityname === item.pname ? '' : item.cityname, item.adname, item.address].filter(Boolean).join(''), ...(Number.isFinite(distance) ? { distance } : {}) }];
        }), undefined, result.poiList?.count);
      });
    }
    private emitPosition(type: 'ready' | 'regionchange' | 'select' | 'markertap' | 'markerdragend', location?: LngLat, source = 'programmatic', markerId?: string) {
      if (!this.map || !this.loaded) return;
      const coordinate = point(location ?? this.map.getCenter()), zoom = this.map.getZoom();
      if (validCoordinate(coordinate) && Number.isFinite(zoom)) this.emit({ ...coordinate, type, zoom, source, markerId });
    }
    private emit(signal: MapSignal) { if (this.isConnected) this.dispatchEvent(new CustomEvent('mapevent', { detail: signal, bubbles: true, composed: true })); }
  }
  customElements.define('daisu-map', BrowserMap);
}
