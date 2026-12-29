export type ElementBackend = 'native' | 'browser' | 'none';
export type ElementMode = ElementBackend | 'auto';
export type NativeElementName = 'daisu-map' | 'daisu-video' | 'video';
/** 平台决定后端，能力声明决定是否允许创建原生扩展；显式 mode 保持可覆盖。 */
export declare function resolveElementBackend(element: NativeElementName, requested?: ElementMode, platform?: string, data?: unknown): ElementBackend;
