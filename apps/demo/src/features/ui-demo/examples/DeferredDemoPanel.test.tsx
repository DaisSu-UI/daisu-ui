import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, render } from '@lynx-js/react/testing-library';
import type { IntersectionObserver, ObserveCallback } from '@lynx-js/types';
import { DeferredDemoPanel } from './DeferredDemoPanel.js';

const originalObserver = lynx.createIntersectionObserver;
afterEach(() => {
  cleanup(); rstest.restoreAllMocks(); rstest.useRealTimers();
  if (!originalObserver) delete (lynx as unknown as Record<string, unknown>).createIntersectionObserver;
});

test('heavy demos wait for visibility, retain their mounted content, and keep reporting visibility', async () => {
  rstest.useFakeTimers();
  let notify: ObserveCallback | undefined;
  const disconnect = rstest.fn(), visible = rstest.fn();
  if (!lynx.createIntersectionObserver) Object.assign(lynx, { createIntersectionObserver() {} });
  rstest.spyOn(lynx, 'createIntersectionObserver').mockImplementation(() => {
    const observer = { relativeToViewport() { return observer; }, observe(_selector: string, callback: ObserveCallback) { notify = callback; }, disconnect };
    return observer as unknown as IntersectionObserver;
  });
  const screen = render(<DeferredDemoPanel height={400} fallbackDelay={false} onVisibilityChange={visible}><text>heavy content</text></DeferredDemoPanel>);
  await rstest.advanceTimersByTimeAsync(0);
  const entry = (shown: boolean) => ({ isIntersecting: shown, intersectionRatio: shown ? 1 : 0 }) as Parameters<ObserveCallback>[0];
  notify?.(entry(false));
  await rstest.advanceTimersByTimeAsync(2000);
  expect(screen.queryByText('heavy content')).toBeNull();
  notify?.(entry(true));
  await rstest.advanceTimersByTimeAsync(64);
  expect(screen.getByText('heavy content')).toBeTruthy();
  notify?.(entry(false));
  expect(visible).toHaveBeenLastCalledWith(false);
  expect(screen.getByText('heavy content')).toBeTruthy();
  screen.unmount();
  expect(disconnect).toHaveBeenCalled();
  await rstest.runOnlyPendingTimersAsync();
  expect(rstest.getTimerCount()).toBe(0);
});
