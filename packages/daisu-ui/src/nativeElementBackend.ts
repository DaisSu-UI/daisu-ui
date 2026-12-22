export type ElementBackend = 'native' | 'browser' | 'none';
export type ElementMode = ElementBackend | 'auto';
export type NativeElementName = 'daisu-map' | 'daisu-video' | 'video';

/** 平台决定后端，能力声明决定是否允许创建原生扩展；显式 mode 保持可覆盖。 */
export function resolveElementBackend(element: NativeElementName, requested: ElementMode = 'auto', platform: string = '', data?: unknown): ElementBackend {
  if (requested !== 'auto') return requested;
  const input = data && typeof data === 'object' ? data as { browserMedia?: unknown; nativeElements?: Record<string, unknown> } : undefined;
  const name = platform.toLowerCase();
  if (name === 'web' || name === 'web-ssr') return 'browser';
  const native = ['android', 'ios', 'harmony', 'windows', 'macos', 'pc'].includes(name);
  if (!native && input?.browserMedia === true) return 'browser';
  return input?.nativeElements?.[element] === true ? 'native' : 'none';
}
