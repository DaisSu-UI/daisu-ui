import { animate } from '@lynx-js/motion';
import type { MainThread } from '@lynx-js/types';
export type MotionStyles = Record<string, string | number | readonly (string | number)[]>;
export type MotionStyleSnapshot = Record<string, string | number>;
export type StyleMotionOptions = {
    duration?: number;
    ease?: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | readonly [number, number, number, number];
    type?: 'tween' | 'spring';
    stiffness?: number;
    damping?: number;
    mass?: number;
};
/**
 * Full Motion interpolation with Lynx style writes. This avoids DOM instanceof
 * checks in the upstream element adapter, including on the H5 main thread.
 * Pass a main-thread-ref snapshot to retain values when animations interrupt.
 * Durations follow Motion and use seconds.
 */
export declare function animateStyles(node: MainThread.Element, targets: MotionStyles, options?: StyleMotionOptions, snapshot?: MotionStyleSnapshot): ReturnType<typeof animate>;
