import { useContext, useEffect, useInitData, useMemo, useRef, useState } from '@lynx-js/react';
import type { ComponentProps, ReactNode } from '@lynx-js/react';
import type { CSSProperties, NodesRef } from '@lynx-js/types';
import { ConfigContext, useConfigProvider } from '../configContext.js';
import type { InputKeyboardAvoidance } from '../configContext.js';
import { createKeyboardViewport, keyboardOverlayLayout } from '../keyboardViewport.js';
import type { KeyboardRect } from '../keyboardViewport.js';
import { useKeyboard, useKeyboardStore, nativeKeyboardHeight } from '../useKeyboard.js';
import { KeyboardContext } from '../keyboardScope.js';
import { createKeyboardStore } from '../keyboardStore.js';
import type { KeyboardScrollViewProps } from '../KeyboardScrollView.js';
import { createScrollPart, createViewPart } from './parts.js';

export type KeyboardProviderRootProps = { children?: ReactNode };
/** Creates an independent keyboard scope; inherited by ConfigProvider and native portals. */
export function KeyboardProviderRoot({ children }: KeyboardProviderRootProps) {
  const [store] = useState(createKeyboardStore);
  const config = useContext(ConfigContext);
  const scopedConfig = useMemo(() => config ? { ...config, keyboardScope: store } : undefined, [config, store]);
  return <KeyboardContext.Provider value={store}>{scopedConfig ? <ConfigContext.Provider value={scopedConfig}>{children}</ConfigContext.Provider> : children}</KeyboardContext.Provider>;
}
export type KeyboardScrollViewRootState = {
  avoidance: InputKeyboardAvoidance;
  inset: number;
  overlay: ReturnType<typeof keyboardOverlayLayout> | null;
  frameStyle: CSSProperties;
  scrollProps: Omit<ComponentProps<'scroll-view'>, 'style'> & { style?: CSSProperties };
};
export type KeyboardScrollViewRootProps = KeyboardScrollViewProps & { render: (state: KeyboardScrollViewRootState) => ReactNode };
function invoke<T>(node: NodesRef | null, method: string, params?: Record<string, unknown>): Promise<T> {
  'background only';
  return new Promise((resolve, reject) => {
    if (!node) { reject(new Error('viewport_unmounted')); return; }
    node.invoke({ method, params, success: value => resolve(value as T), fail: reject }).exec();
  });
}

/** Input, Textarea and InputNumber share this viewport through ConfigProvider. */
export function KeyboardScrollViewRoot({ children, flexible = true, mode = 'content', bindscroll, style, render, ...props }: KeyboardScrollViewRootProps) {
  const [id] = useState(() => ({}));
  const store = useKeyboardStore();
  const keyboardOverlay = mode === 'overlay';
  const scroll = useRef<NodesRef | null>(null);
  const offset = useRef(0);
  const browser = (useInitData() as { browserMedia?: boolean } | undefined)?.browserMedia === true;
  const { environment } = useConfigProvider();
  const screen = useRef(environment.screenHeight || environment.viewportHeight);
  screen.current = environment.screenHeight || environment.viewportHeight;
  const [inset, setInset] = useState(0);
  const [frame, setFrame] = useState<KeyboardRect | null>(null);
  const frameRef = useRef<KeyboardRect | null>(null);
  const measurement = useRef(0);
  const { height: globalHeight } = useKeyboard();
  const controller = useMemo(() => createKeyboardViewport<NodesRef>({
    field: node => { 'background only'; return invoke(node, 'boundingClientRect', { relativeTo: 'screen', androidEnableTransformProps: true }); },
    viewport: () => { 'background only'; return invoke(scroll.current, 'boundingClientRect', { relativeTo: 'screen', androidEnableTransformProps: true }); },
    offset: async () => {
      'background only';
      if (browser) return offset.current;
      try {
        const info = await invoke<{ scrollY?: number; scrollTop?: number }>(scroll.current, 'getScrollInfo');
        const value = info.scrollY ?? info.scrollTop;
        return typeof value === 'number' && Number.isFinite(value) ? value : offset.current;
      } catch { return offset.current; }
    },
    screenHeight: () => screen.current,
    scroll: offset => { 'background only'; scroll.current?.invoke({ method: 'scrollTo', params: { offset, smooth: true } }).exec(); },
    inset: height => { 'background only'; setInset(height); store.publish(id, height); },
  }), [id, browser, store]);
  const avoidance = useMemo(() => ({
    onFocus(node: NodesRef) {
      'background only';
      if (keyboardOverlay && (!frameRef.current || !store.getHeight())) {
        const ticket = ++measurement.current;
        void invoke<KeyboardRect>(scroll.current, 'boundingClientRect', { relativeTo: 'screen', androidEnableTransformProps: true }).then(rect => {
          if (ticket !== measurement.current || !Number.isFinite(rect.top) || !Number.isFinite(rect.bottom) || rect.bottom <= rect.top) return;
          frameRef.current = rect;
          setFrame(rect);
          controller.onInput(node);
        }).catch(() => {});
      }
      store.claim(id); controller.onFocus(node); controller.onKeyboardHeightChange({ height: store.getHeight() });
    },
    onBlur: controller.onBlur,
    onInput: controller.onInput,
    onKeyboardHeightChange(event: { height: number }) { 'background only'; controller.onKeyboardHeightChange({ height: nativeKeyboardHeight(event.height, browser) }); },
  }), [controller, id, browser, keyboardOverlay, store]);
  useEffect(() => { if (!globalHeight) controller.hide(); }, [globalHeight, controller]);
  useEffect(() => () => { ++measurement.current; controller.dispose(); store.release(id); }, [controller, store, id]);
  const overlay = keyboardOverlay && inset > 0 && frame ? keyboardOverlayLayout(frame, screen.current, inset) : null;
  const scrollStyle = !overlay ? style : { ...style, height: `${overlay.visible}px`, minHeight: '0px', flexGrow: 0, flexShrink: 0, flexBasis: 'auto' };
  return render({
    avoidance, inset: keyboardOverlay ? 0 : inset, overlay,
    frameStyle: { display: 'flex', flexDirection: 'column', minHeight: '0px', flexGrow: flexible ? 1 : 0, flexShrink: 1, flexBasis: flexible ? '0px' : 'auto', ...(flexible ? { height: '0px' } : {}), ...(overlay ? { height: `${overlay.height}px`, flexGrow: 0, flexShrink: 0, flexBasis: 'auto' } : {}) },
    scrollProps: { ...props, style: scrollStyle, children, ref: scroll, bindscroll: event => {
      'background only';
      offset.current = Math.max(0, event.detail.scrollTop);
      if (typeof bindscroll === 'function') bindscroll(event);
    } },
  });
}
export const KeyboardScrollViewport = createScrollPart('KeyboardScrollViewport');
export const KeyboardScrollSpace = createViewPart('KeyboardScrollSpace');
export const KeyboardScrollCovered = createViewPart('KeyboardScrollCovered');
