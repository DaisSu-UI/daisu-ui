import type { ElementMode, NativeElementName } from './nativeElementBackend.js';
/** SystemInfo 在 Lynx 主/后台运行时可用；不读取页面里的 window/document。 */
export declare function useElementBackend(element: NativeElementName, mode?: ElementMode): import("./nativeElementBackend.js").ElementBackend;
