import { useContext, useEffect, useInitData, useMemo, useRef, useState } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import { ConfigContext } from './configContext.js';
import type { InputKeyboardAvoidance } from './configContext.js';
import { KeyboardContext } from './keyboardScope.js';
import { createKeyboardStore } from './keyboardStore.js';
import { keyboardHeightInCssPixels } from './keyboardViewport.js';

export function useKeyboardStore() {
  const config = useContext(ConfigContext);
  const ambient = useContext(KeyboardContext);
  const [local] = useState(createKeyboardStore);
  return config?.keyboardScope ?? ambient ?? local;
}
export type KeyboardState = {
  /** Current keyboard height in CSS pixels. */
  height: number;
  visible: boolean;
  /** Clear layout state after a host keyboard-hidden event; does not close the OS keyboard. */
  reset: () => void;
};
export function useKeyboard(): KeyboardState {
  const store = useKeyboardStore();
  const [height, setHeight] = useState(store.getHeight);
  useEffect(() => {
    const unsubscribe = store.subscribe(setHeight);
    setHeight(store.getHeight());
    return unsubscribe;
  }, [store]);
  return { height, visible: height > 0, reset: store.reset };
}
export function nativeKeyboardHeight(height: number, browser: boolean) {
  'background only';
  return keyboardHeightInCssPixels(height, typeof SystemInfo === 'undefined' ? '' : SystemInfo.platform, typeof SystemInfo === 'undefined' ? 1 : SystemInfo.pixelRatio, browser);
}
/** Fallback for fields outside a KeyboardScrollView. Use a KeyboardProvider or ConfigProvider scope. */
export function useKeyboardAvoidance(): InputKeyboardAvoidance {
  const store = useKeyboardStore();
  const [id] = useState(() => ({}));
  const input = useRef<NodesRef | null>(null);
  const browser = (useInitData() as { browserMedia?: boolean } | undefined)?.browserMedia === true;
  useEffect(() => () => store.release(id), [store, id]);
  return useMemo(() => ({
    onFocus(node: NodesRef) { 'background only'; input.current = node; store.claim(id); },
    onBlur(node: NodesRef) { 'background only'; if (input.current === node) input.current = null; },
    onKeyboardHeightChange(event: { height: number }) {
      'background only';
      const next = nativeKeyboardHeight(event.height, browser);
      if (next > 0 && !input.current) return;
      store.publish(id, next);
      if (next > 0) input.current?.invoke({ method: 'scrollIntoView', params: { scrollIntoViewOptions: { behavior: 'smooth', block: 'center', inline: 'nearest' } } }).exec();
    },
  }), [store, id, browser]);
}
