const types = ['selection', 'light', 'medium', 'heavy'];
const statuses = ['triggered', 'disabled', 'throttled', 'unsupported', 'failed'];
const lastRequests = new WeakMap();
export function normalizeHapticResult(value) {
    const status = value && typeof value === 'object' && 'status' in value ? value.status : undefined;
    return { status: typeof status === 'string' && statuses.includes(status) ? status : 'failed' };
}
/** Optional enhancement: never throws or delays the caller's UI state update. */
export async function triggerHapticFeedback(adapter, type = 'selection', options = {}) {
    'background only';
    if (options.enabled === false)
        return { status: 'disabled' };
    if (adapter === null)
        return { status: 'disabled' };
    if (!adapter)
        return { status: 'unsupported' };
    if (!types.includes(type))
        return { status: 'failed' };
    const interval = Number.isFinite(options.minInterval) && options.minInterval >= 0 ? options.minInterval : 80;
    const now = Date.now(), last = lastRequests.get(adapter);
    if (last !== undefined && now >= last && now - last < interval)
        return { status: 'throttled' };
    lastRequests.set(adapter, now);
    try {
        return normalizeHapticResult(await adapter.trigger(type));
    }
    catch {
        return { status: 'failed' };
    }
}
/** Uses the application's existing request/reply transport, never reads NativeModules. */
export function createHapticAdapter(call) {
    return {
        async trigger(type) {
            'background only';
            if (!types.includes(type))
                return { status: 'failed' };
            try {
                return normalizeHapticResult(await call('device.haptic', { type }));
            }
            catch {
                return { status: 'unsupported' };
            }
        },
    };
}
/** Explicit browser fallback; navigator is resolved lazily, only on user interaction. */
export function createBrowserHapticAdapter() {
    return {
        trigger(type) {
            'background only';
            if (!types.includes(type))
                return { status: 'failed' };
            const browser = globalThis.navigator;
            if (typeof browser?.vibrate !== 'function')
                return { status: 'unsupported' };
            try {
                const duration = { selection: 10, light: 15, medium: 25, heavy: 40 }[type];
                return { status: browser.vibrate(duration) ? 'triggered' : 'unsupported' };
            }
            catch {
                return { status: 'failed' };
            }
        },
    };
}
