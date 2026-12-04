import { expect, test } from '@rstest/core';
import { resolveSharedEasing } from './sharedEasing.js';

test('keeps the existing per-direction defaults and permits partial overrides', () => {
  expect(resolveSharedEasing(undefined, 'enter')).toEqual([0.22, 1, 0.36, 1]);
  expect(resolveSharedEasing(undefined, 'leave')).toEqual([0.32, 0, 0.2, 1]);
  expect(resolveSharedEasing({ enter: 'linear' }, 'enter')).toBe('linear');
  expect(resolveSharedEasing({ enter: 'linear' }, 'leave')).toEqual([0.32, 0, 0.2, 1]);
  for (const name of ['linear', 'easeIn', 'easeOut', 'easeInOut']) {
    expect(resolveSharedEasing(name, 'enter')).toBe(name);
    expect(resolveSharedEasing(name, 'leave')).toBe(name);
  }
  expect(resolveSharedEasing({ enter: 'easeIn', leave: [0.4, 0, 0.2, 1] }, 'leave')).toEqual([0.4, 0, 0.2, 1]);
});

test('invalid or overshooting curves fall back independently without reaching the animation driver', () => {
  const invalid = [null, 'spring', {}, [], [0, 0, 1], [0, 0, 1, 1, 1],
    [NaN, 0, 1, 1], [0, Infinity, 1, 1], [-0.1, 0, 1, 1], [0, -0.2, 1, 1],
    [0, 0, 1.1, 1], [0, 0, 1, 1.2], ['0', 0, 1, 1]];
  for (const value of invalid) {
    expect(resolveSharedEasing(value, 'enter')).toEqual([0.22, 1, 0.36, 1]);
    expect(resolveSharedEasing({ enter: value, leave: 'linear' }, 'enter')).toEqual([0.22, 1, 0.36, 1]);
    expect(resolveSharedEasing({ enter: value, leave: 'linear' }, 'leave')).toBe('linear');
  }
  const input = [0, 0, 1, 1];
  const curve = resolveSharedEasing(input, 'enter');
  input[0] = 2;
  expect(curve).toEqual([0, 0, 1, 1]);
});
