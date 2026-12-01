import { useInitData } from '@lynx-js/react';
import { resolveElementBackend } from './nativeElementBackend.js';
import type { ElementMode, NativeElementName } from './nativeElementBackend.js';

/** SystemInfo 在 Lynx 主/后台运行时可用；不读取页面里的 window/document。 */
export function useElementBackend(element: NativeElementName, mode?: ElementMode) {
  const data = useInitData();
  const platform = typeof SystemInfo === 'undefined' ? '' : String(SystemInfo.platform ?? '');
  return resolveElementBackend(element, mode, platform, data);
}
