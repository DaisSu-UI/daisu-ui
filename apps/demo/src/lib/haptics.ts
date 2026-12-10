import { createHapticAdapter } from '@daisu-ui/ui';
import type { HapticFeedbackType } from '@daisu-ui/ui';

type DemoEmitter = {
  addListener: (event: string, listener: (payload: unknown) => void) => void;
  removeListener: (event: string, listener: (payload: unknown) => void) => void;
};
function getHapticEmitter() {
  'background only';
  return lynx.getJSModule('GlobalEventEmitter');
}
function postHapticRequest(browser: boolean, requestId: string, type: HapticFeedbackType) {
  'background only';
  if (browser) NativeModules.DemoBridge.postMessage(JSON.stringify({ type: 'haptic', requestId, feedback: type }));
  else NativeModules.FlutterBridge.postMessage('host', JSON.stringify({ requestId, method: 'device.haptic', args: { type } }));
}

let sequence = 0;
/** Only the standalone Demo owns this transport; production apps use their existing host client. */
export function createDemoHaptics(browser: boolean) {
  const pending = new Set<() => void>();
  let disposed = false;
  const adapter = createHapticAdapter((_method, args) => {
    'background only';
    if (disposed) return Promise.resolve({ status: 'disabled' });
    return new Promise(resolve => {
      'background only';
      const requestId = `demo-haptic-${++sequence}`;
      const event = browser ? 'demo.haptic' : 'host.response';
      let emitter: DemoEmitter | undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;
      let settled = false;
      const finish = (result: unknown) => {
        'background only';
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        emitter?.removeListener(event, listener);
        pending.delete(cancel);
        resolve(result);
      };
      const cancel = () => { 'background only'; finish({ status: 'disabled' }); };
      const listener = (payload: unknown) => {
        'background only';
        if (!payload || typeof payload !== 'object') return;
        const reply = payload as { requestId?: string; data?: unknown; error?: string };
        if (reply.requestId === requestId) finish(reply.error ? { status: 'unsupported' } : reply.data);
      };
      try {
        emitter = getHapticEmitter();
        emitter.addListener(event, listener);
        pending.add(cancel);
        timer = setTimeout(() => finish({ status: 'unsupported' }), 2000);
        postHapticRequest(browser, requestId, args.type);
      } catch { finish({ status: 'unsupported' }); }
    });
  });
  return {
    adapter,
    dispose() {
      'background only';
      disposed = true;
      for (const cancel of [...pending]) cancel();
    },
  };
}
