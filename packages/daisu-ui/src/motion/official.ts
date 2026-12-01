import {
  animate as lynxAnimate,
  springValue as lynxSpringValue,
  styleEffect as lynxStyleEffect,
} from '@lynx-js/motion';
import { ensureMotionRuntime } from './runtime.js';

/** Preserve upstream overloads while supplying the clock required by Lynx hosts. */
export const animate = ((...args: Parameters<typeof lynxAnimate>) => {
  'main thread';
  ensureMotionRuntime();
  return lynxAnimate(...args);
}) as typeof lynxAnimate;

export const springValue = ((...args: Parameters<typeof lynxSpringValue>) => {
  'main thread';
  ensureMotionRuntime();
  return lynxSpringValue(...args);
}) as typeof lynxSpringValue;

export const styleEffect = ((...args: Parameters<typeof lynxStyleEffect>) => {
  'main thread';
  ensureMotionRuntime();
  return lynxStyleEffect(...args);
}) as typeof lynxStyleEffect;
