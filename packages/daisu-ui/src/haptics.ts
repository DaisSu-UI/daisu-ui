/** Semantic native feedback; no waveform, duration or platform module leaks into UI. */
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';
/** triggered means the platform accepted the request, not proof the motor vibrated. */
export type HapticFeedbackStatus = 'triggered' | 'disabled' | 'throttled' | 'unsupported' | 'failed';
export type HapticFeedbackResult = Readonly<{ status: HapticFeedbackStatus }>;
export type HapticAdapter = {
  /** Called from background events only; host preferences always have the final say. */
  trigger: (type: HapticFeedbackType) => HapticFeedbackResult | Promise<HapticFeedbackResult>;
};
export type HapticHostCall = (method: 'device.haptic', args: { type: HapticFeedbackType }) => Promise<unknown>;
export type HapticFeedbackOptions = {
  /** Local opt-out; cannot override the host's global preference. */
  enabled?: boolean;
  /** Minimum interval across callers sharing an adapter, default 80ms. No trailing queue. */
  minInterval?: number;
};
/** Component-level controls, following ArkUI's explicit enableHapticFeedback switch. */
export type HapticFeedbackProps = {
  /** 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 */
  enableHapticFeedback?: boolean;
  /** 语义反馈类型，默认selection。 */
  hapticFeedbackType?: HapticFeedbackType;
};

const types: readonly string[] = ['selection', 'light', 'medium', 'heavy'];
const statuses: readonly string[] = ['triggered', 'disabled', 'throttled', 'unsupported', 'failed'];
const lastRequests = new WeakMap<HapticAdapter, number>();

export function normalizeHapticResult(value: unknown): HapticFeedbackResult {
  const status = value && typeof value === 'object' && 'status' in value ? value.status : undefined;
  return { status: typeof status === 'string' && statuses.includes(status) ? status as HapticFeedbackStatus : 'failed' };
}

/** Optional enhancement: never throws or delays the caller's UI state update. */
export async function triggerHapticFeedback(
  adapter: HapticAdapter | null | undefined,
  type: HapticFeedbackType = 'selection',
  options: HapticFeedbackOptions = {},
): Promise<HapticFeedbackResult> {
  'background only';
  if (options.enabled === false) return { status: 'disabled' };
  if (adapter === null) return { status: 'disabled' };
  if (!adapter) return { status: 'unsupported' };
  if (!types.includes(type)) return { status: 'failed' };
  const interval = Number.isFinite(options.minInterval) && options.minInterval! >= 0 ? options.minInterval! : 80;
  const now = Date.now(), last = lastRequests.get(adapter);
  if (last !== undefined && now >= last && now - last < interval) return { status: 'throttled' };
  lastRequests.set(adapter, now);
  try { return normalizeHapticResult(await adapter.trigger(type)); }
  catch { return { status: 'failed' }; }
}

/** Uses the application's existing request/reply transport, never reads NativeModules. */
export function createHapticAdapter(call: HapticHostCall): HapticAdapter {
  return {
    async trigger(type) {
      'background only';
      if (!types.includes(type)) return { status: 'failed' };
      try { return normalizeHapticResult(await call('device.haptic', { type })); }
      catch { return { status: 'unsupported' }; }
    },
  };
}

/** Explicit browser fallback; navigator is resolved lazily, only on user interaction. */
export function createBrowserHapticAdapter(): HapticAdapter {
  return {
    trigger(type) {
      'background only';
      if (!types.includes(type)) return { status: 'failed' };
      const browser = (globalThis as unknown as { navigator?: { vibrate?: (duration: number) => boolean } }).navigator;
      if (typeof browser?.vibrate !== 'function') return { status: 'unsupported' };
      try {
        const duration = { selection: 10, light: 15, medium: 25, heavy: 40 }[type];
        return { status: browser.vibrate(duration) ? 'triggered' : 'unsupported' };
      } catch { return { status: 'failed' }; }
    },
  };
}
