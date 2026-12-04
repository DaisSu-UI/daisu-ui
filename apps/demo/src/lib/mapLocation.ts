import type { MapPickerLocationReply } from '@daisu-ui/ui';

let sequence = 0;
export type LocationReply = MapPickerLocationReply;

/** 两端均通过带请求标识的事件异步返回，退出页面立即移除监听。 */
export function requestCurrentLocation(browser: boolean, receive: (result: LocationReply) => void): () => void {
  'background only';
  const requestId = `demo-location-${Date.now()}-${++sequence}`;
  const emitter = lynx.getJSModule('GlobalEventEmitter');
  const event = browser ? 'demo.location' : 'host.response';
  let settled = false;
  const dispose = (cancelHost = true) => {
    'background only';
    if (settled) return;
    settled = true;
    if (cancelHost) {
      try {
        if (browser) NativeModules.DemoBridge.postMessage(JSON.stringify({type:'map-location-cancel',requestId}));
        else NativeModules.FlutterBridge.postMessage('host',JSON.stringify({requestId:`cancel-${requestId}`,method:'location.cancel',args:{requestId}}));
      } catch { /* 宿主不可达时仍必须释放监听。 */ }
    }
    clearTimeout(timeout);
    emitter.removeListener(event, listener);
  };
  const finish = (result: LocationReply) => {
    'background only';
    if (settled) return;
    dispose(result.error === 'location_timeout');
    const point = result.data;
    receive(point && Number.isFinite(point.latitude) && Math.abs(point.latitude) <= 90
      && Number.isFinite(point.longitude) && Math.abs(point.longitude) <= 180
      ? { data: point } : { error: result.error || 'coordinate_unavailable' });
  };
  const listener = (payload: unknown) => {
    'background only';
    if (!payload || typeof payload !== 'object') return;
    const value = payload as LocationReply & { requestId?: string };
    if (value?.requestId === requestId) finish(value);
  };
  const timeout = setTimeout(() => finish({ error: 'location_timeout' }), 45000);
  emitter.addListener(event, listener);
  try {
    if (browser) NativeModules.DemoBridge.postMessage(JSON.stringify({ type: 'map-location', requestId }));
    else NativeModules.FlutterBridge.postMessage('host', JSON.stringify({ requestId, method: 'location.current', args: { coordinateOnly: true } }));
  } catch {
    finish({ error: 'location_unsupported' });
  }
  return () => dispose();
}
