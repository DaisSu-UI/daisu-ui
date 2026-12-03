import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import { afterEach, beforeEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { ConfigProvider, Input, InputNumber, RootPortal, RootPortalHost, Textarea, KeyboardProvider, KeyboardScrollView, useKeyboard } from './index.js';

let container: Element | undefined;
let offset = 0;
const scrollTo = rstest.fn();

beforeEach(() => {
  offset = 0; scrollTo.mockClear();
  const createQuery = lynx.createSelectorQuery.bind(lynx);
  rstest.spyOn(lynx, 'createSelectorQuery').mockImplementation(() => {
    const query = createQuery(), select = query.select.bind(query);
    query.select = selector => selector.startsWith('[react-ref-') ? {
      invoke: (options: Parameters<NodesRef['invoke']>[0]) => ({ exec() {
        const element = container?.querySelector(selector);
        if (options.method === 'boundingClientRect') {
          options.success?.(element?.tagName.toLowerCase() === 'scroll-view' ? { top: 100, bottom: 700 } : { top: 650, bottom: 690 });
        } else if (options.method === 'getScrollInfo') options.success?.({ scrollY: offset });
        else if (options.method === 'scrollTo') {
          offset = Number((options.params as { offset?: number })?.offset ?? 0);
          scrollTo(offset); options.success?.({});
        } else options.success?.({});
      } }),
    } as unknown as NodesRef : select(selector);
    return query;
  });
});
afterEach(() => { cleanup(); container = undefined; rstest.restoreAllMocks(); });

function emit(selector: string, name: string, detail: unknown) {
  fireEvent(lynx.createSelectorQuery().select(selector) as unknown as Element,
    Object.assign(new Event(`bindEvent:${name}`), { eventName: name, eventType: 'bindEvent', detail }));
}
function open(node: ReactNode) {
  const screen = render(<ConfigProvider environment={{ screenHeight: 800, viewportHeight: 800, viewportWidth: 360 }}>
    <RootPortalHost>{node}</RootPortalHost>
  </ConfigProvider>);
  container = screen.container;
  return screen;
}
function showKeyboard(selector: string) {
  const ratio = typeof SystemInfo !== 'undefined' && SystemInfo.platform === 'Android' ? SystemInfo.pixelRatio || 1 : 1;
  emit(selector, 'focus', {});
  emit(selector, 'keyboardheightchange', { height: 300 * ratio });
}

for (const kind of ['input', 'textarea', 'number'] as const) {
  test(`ordinary ${kind} inherits avoidance and restores its offset`, async () => {
    const field = kind === 'textarea' ? <Textarea value="" /> : kind === 'number' ? <InputNumber value="1" /> : <Input value="" />;
    const screen = open(<KeyboardScrollView>{field}</KeyboardScrollView>);
    showKeyboard(kind === 'textarea' ? 'textarea' : 'input');
    await waitFor(() => expect(scrollTo).toHaveBeenCalledWith(202));
    emit(kind === 'textarea' ? 'textarea' : 'input', 'keyboardheightchange', { height: 0 });
    await waitFor(() => expect(scrollTo).toHaveBeenLastCalledWith(0));
    expect(screen.container.querySelector('.ui-keyboard-covered')).toBeNull();
  });
}
test('overlay reserves the covered tail outside the viewport and leaves footer untouched', async () => {
  const screen = open(<><KeyboardScrollView mode="overlay" flexible={false}><Input value="" /></KeyboardScrollView><view className="footer"><text>Confirm</text></view></>);
  showKeyboard('input');
  await waitFor(() => expect(screen.container.querySelector('.ui-keyboard-covered')).toBeTruthy());
  expect(screen.container.querySelector('scroll-view .footer')).toBeNull();
  expect(screen.container.querySelector('.ui-keyboard-viewport')?.getAttribute('style')).toMatch(/height:\s*600px/);
  expect(screen.container.querySelector('.ui-keyboard-covered')?.getAttribute('style')).toMatch(/height:\s*200px/);
  emit('input', 'keyboardheightchange', { height: 0 });
  await waitFor(() => expect(screen.container.querySelector('.ui-keyboard-covered')).toBeNull());
});
function Probe({ name }: { name: string }) {
  const keyboard = useKeyboard();
  return <text className={name}>{keyboard.height}</text>;
}
test('independent providers isolate heights while native portals inherit their source scope', async () => {
  const screen = open(<><KeyboardProvider><Probe name="outer" /><ConfigProvider><RootPortal><KeyboardScrollView><Input inputClassName="portal-field" value="" /></KeyboardScrollView><Probe name="portal" /></RootPortal></ConfigProvider></KeyboardProvider><KeyboardProvider><Probe name="sibling" /></KeyboardProvider></>);
  await waitFor(() => expect(screen.container.querySelector('.portal-field')).toBeTruthy());
  showKeyboard('.portal-field');
  await waitFor(() => expect(screen.container.querySelector('.portal')?.textContent).toBe('300'));
  expect(screen.container.querySelector('.outer')?.textContent).toBe('300');
  expect(screen.container.querySelector('.sibling')?.textContent).toBe('0');
});
