import { expect, test, rstest } from '@rstest/core';
import { createKeyboardStore } from './keyboardStore.js';
test('only current owner may publish or release keyboard state; reset leaves native keyboard untouched', () => {
  const store = createKeyboardStore(), first = {}, second = {}, listener = rstest.fn();
  const unsubscribe = store.subscribe(listener);
  store.claim(first); store.publish(first, 300);
  store.claim(second); store.publish(first, 0); store.release(first);
  expect(store.getHeight()).toBe(300);
  store.publish(second, NaN); store.publish(second, -1);
  expect(listener).toHaveBeenCalledTimes(1);
  store.publish(second, 250); store.reset();
  expect(store.getHeight()).toBe(0);
  unsubscribe(); store.publish(second, 100);
  expect(listener).toHaveBeenCalledTimes(3);
  store.release(second); expect(store.getHeight()).toBe(0);
});
