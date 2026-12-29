/** Semantic native feedback; no waveform, duration or platform module leaks into UI. */
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';
/** triggered means the platform accepted the request, not proof the motor vibrated. */
export type HapticFeedbackStatus = 'triggered' | 'disabled' | 'throttled' | 'unsupported' | 'failed';
export type HapticFeedbackResult = Readonly<{
    status: HapticFeedbackStatus;
}>;
export type HapticAdapter = {
    /** Called from background events only; host preferences always have the final say. */
    trigger: (type: HapticFeedbackType) => HapticFeedbackResult | Promise<HapticFeedbackResult>;
};
export type HapticHostCall = (method: 'device.haptic', args: {
    type: HapticFeedbackType;
}) => Promise<unknown>;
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
export declare function normalizeHapticResult(value: unknown): HapticFeedbackResult;
/** Optional enhancement: never throws or delays the caller's UI state update. */
export declare function triggerHapticFeedback(adapter: HapticAdapter | null | undefined, type?: HapticFeedbackType, options?: HapticFeedbackOptions): Promise<HapticFeedbackResult>;
/** Uses the application's existing request/reply transport, never reads NativeModules. */
export declare function createHapticAdapter(call: HapticHostCall): HapticAdapter;
/** Explicit browser fallback; navigator is resolved lazily, only on user interaction. */
export declare function createBrowserHapticAdapter(): HapticAdapter;
